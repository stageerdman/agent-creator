import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, appendFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createUsageBook, meterEngine, usageReport } from "./index.mjs";
import { toRecord } from "./usageRecord.mjs";

const tempHome = () => mkdtemp(join(tmpdir(), "usage-"));
// Local time, so day boundaries match what the report means by "today".
const local = (day, hour = 12) => new Date(2026, 10, day, hour);
const rec = (at, source, agentId, inputTokens, outputTokens, estimated = false) =>
  ({ at: at.toISOString(), source, agentId, inputTokens, outputTokens, estimated });

test("record: reported usage is used as is", () => {
  const record = toRecord({ source: "sketcher", agentId: "a1", input: { message: "hi" }, reply: { text: "yo", usage: { inputTokens: 13, outputTokens: 2 } }, at: local(30) });
  assert.deepEqual(record, { at: local(30).toISOString(), source: "sketcher", agentId: "a1", inputTokens: 13, outputTokens: 2, estimated: false });
});

test("record: no usage from the CLI → estimated from prompt, message and reply, and marked", () => {
  const record = toRecord({ source: "nope", input: { systemPrompt: "12345678", message: "1234" }, reply: { text: "12345", usage: null } });
  assert.equal(record.source, "other");
  assert.equal(record.agentId, null);
  assert.deepEqual([record.inputTokens, record.outputTokens, record.estimated], [3, 2, true]);
});

test("book: records survive a reopen; a broken line is skipped", async () => {
  const home = await tempHome();
  const first = createUsageBook({ home });
  assert.deepEqual(await first.all(), []);
  await first.add(rec(local(30), "sketcher", "a1", 1, 2));
  await appendFile(first.file, "{torn\n");
  await first.add(rec(local(30), "other", null, 3, 4));
  const reopened = createUsageBook({ home });
  assert.deepEqual((await reopened.all()).map((r) => r.source), ["sketcher", "other"]);
});

test("report: ranges start at local midnight; totals, sources, agents, days", () => {
  const records = [
    rec(local(1), "conversations", "old", 100, 100),
    rec(local(24, 0), "test-ground", "a1", 10, 5, true),
    rec(local(29), "sketcher", "a1", 20, 10),
    rec(local(30, 1), "conversations", "a2", 30, 30),
    rec(local(30, 9), "other", null, 1, 1),
  ];
  const nameOf = (id) => ({ a1: "Tony", a2: "Ada" })[id] ?? null;
  const now = local(30, 18);

  const week = usageReport(records, { range: "7d", now, nameOf });
  assert.equal(week.since, local(24, 0).toISOString());
  assert.deepEqual(week.total, { inputTokens: 61, outputTokens: 46, totalTokens: 107, calls: 4, estimatedCalls: 1 });
  assert.equal(week.bySource["test-ground"].estimatedCalls, 1);
  assert.deepEqual(Object.keys(week.bySource), ["sketcher", "test-ground", "conversations", "other"]);
  assert.deepEqual(week.byAgent.map((a) => [a.agentId, a.name, a.totalTokens]), [["a2", "Ada", 60], ["a1", "Tony", 45]]);
  assert.equal(week.byAgent[1].bySource.sketcher.totalTokens, 30);
  assert.deepEqual(week.byDay.map((d) => [d.day, d.calls]), [["2026-11-24", 1], ["2026-11-29", 1], ["2026-11-30", 2]]);

  assert.equal(usageReport(records, { range: "today", now }).total.calls, 2);
  const all = usageReport(records, { now, nameOf });
  assert.equal(all.since, null);
  assert.equal(all.total.calls, 5);
  assert.equal(all.byAgent.find((a) => a.agentId === "old").name, null);
  assert.throws(() => usageReport(records, { range: "1y" }), RangeError);
});

test("metered engine: records each call with its tag, strips the meter, keeps the reply", async () => {
  const seen = [];
  const engine = { askAgent: async (input, options) => { seen.push(options); return { text: "ok", usage: { inputTokens: 5, outputTokens: 1 } }; }, checkCli: () => "cli" };
  const book = createUsageBook({ home: await tempHome() });
  const metered = meterEngine(engine, book);
  const reply = await metered.askAgent({ message: "hi" }, { traceId: "t1", meter: { source: "test-ground", agentId: "a1" } });
  assert.equal(reply.text, "ok");
  assert.deepEqual(seen, [{ traceId: "t1" }]);
  assert.equal(metered.checkCli(), "cli");
  const [record] = await book.all();
  assert.deepEqual([record.source, record.agentId, record.inputTokens, record.estimated], ["test-ground", "a1", 5, false]);
});

test("metered engine: a failing write never fails the call; a failed call records nothing", async () => {
  const brokenBook = { add: async () => { throw new Error("disk full"); } };
  const ok = meterEngine({ askAgent: async () => ({ text: "ok", usage: null }) }, brokenBook);
  assert.equal((await ok.askAgent({ message: "hi" })).text, "ok");

  const book = createUsageBook({ home: await tempHome() });
  const failing = meterEngine({ askAgent: async () => { throw new Error("cli down"); } }, book);
  await assert.rejects(failing.askAgent({ message: "hi" }), /cli down/);
  assert.deepEqual(await book.all(), []);
});
