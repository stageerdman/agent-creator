// Logic check of the Three to Thrive workflows (Elon, 2026-12-01): one test
// per bug found, each failing today. They are `todo` so `npm test` stays
// green; whoever lands a fix drops the `todo` on its test. Each fix proposed
// in the report was checked by patching it in locally and seeing its test pass.

import { test, after } from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createAgentStore } from "../agentStore.mjs";
import { CantExtract } from "../errors.mjs";
import { sourcesOf } from "../knowledge/sources.mjs";
import { createLane } from "../sourceText/lane.mjs";
import { createSourceMemory } from "../sourceText/memory.mjs";
import { runModel } from "../../server/public/run-model.js";
import { decide, problemsOf } from "./gate.mjs";
import { createWorkflowRunner } from "./run.mjs";

const home = await mkdtemp(join(tmpdir(), "agent-creator-logic-check-"));
after(() => rm(home, { recursive: true, force: true }));
const store = createAgentStore({ home });

const DISK = { "/d/a.md": "alpha" };
const readOriginal = async (path) => (path in DISK ? Buffer.from(DISK[path]) : Promise.reject(new Error("ENOENT")));
const onDisk = (path, fields = {}) => ({ path, name: path, size: 5, source: `/d/${path}`, feeds: ["rag"], ...fields });
// A file the page added with Add…: no original path, its bytes come by PUT /sources.
const fromBrowser = (path, fields = {}) => ({ path, name: path, size: 5, feeds: ["rag"], ...fields });

function fakeTranscriber(outcomes = {}) {
  const calls = [];
  const transcribe = async (path) => {
    calls.push(path);
    const answer = outcomes[path]?.shift() ?? "ok";
    if (answer === "ok") return { text: `words of ${path}`, verdict: "ok" };
    throw new CantExtract(path, answer);
  };
  return { calls, transcribe, probeDuration: async () => 60 };
}

async function setup({ files, outcomes, knowledge = async () => ({}) }) {
  const { id } = await store.createAgent();
  await store.saveDraft(id, { files });
  const transcriber = fakeTranscriber(outcomes);
  const memory = createSourceMemory({ store, readOriginal });
  const builders = { knowledge, instructions: async () => ({}), skills: async () => ({ textReady: true }) };
  const make = () => createWorkflowRunner({ store, memory, transcriber, builders, lane: createLane(), seenOf: async () => "5:1" });
  const runner = make();
  const run = async () => {
    const events = [];
    await runner.run(id, "knowledge", { send: (type, data) => events.push({ type, ...data }) });
    return events;
  };
  return { id, runner, run, transcriber, memory, make };
}

const last = (events) => events.at(-1);

// A. memory.putSource throws media bytes away (extractText → "media"), so the
// file has no `source` and the run can only call it "no-copy".
test("A: audio added in the browser is transcribed by the Knowledge run", { todo: "bug A" }, async () => {
  const { id, run, memory, transcriber } = await setup({ files: [fromBrowser("talk.mp3")] });
  await memory.putSource(id, "talk.mp3", Buffer.from("ID3 fake mp3 bytes"));
  const events = await run();
  assert.equal(transcriber.calls.length, 1, "the transcriber is asked");
  assert.equal(last(events).type, "done");
  assert.equal((await store.loadAgent(id)).files[0].text, "ok");
});

// B. The gate offers Read with Claude for a scanned PDF that has no original;
// readWithClaude then refuses ("no original on this Mac") → the UI can't recover.
test("B: Read with Claude is only offered when there is an original to read", { todo: "bug B" }, () => {
  const [problem] = problemsOf([fromBrowser("scan.pdf", { text: "scanned-pdf" })]);
  assert.ok(!problem.fixes.includes("read-with-claude"), `offered: ${problem.fixes}`);
  const [withOriginal] = problemsOf([onDisk("scan.pdf", { text: "scanned-pdf" })]);
  assert.ok(withOriginal.fixes.includes("read-with-claude"));
});

// C. tracked() replaces the status with { state: "stopped", problems } and
// drops the plan; run-model.load() needs the plan, so a reload loses the gate.
test("C: a run stopped at the gate can be rejoined after a reload", { todo: "bug C" }, async () => {
  const { id, run, runner } = await setup({ files: [onDisk("a.md"), onDisk("v.mp4", { text: "media" })], outcomes: { "/d/v.mp4": ["no-audio"] } });
  assert.equal(last(await run()).type, "problems");
  const status = await runner.status(id, "knowledge");
  assert.equal(status.state, "stopped");
  assert.ok(status.plan, "the stopped status keeps the plan");
  assert.equal(runModel().load(status), true, "the page can draw the gate again");
});

// D. Status lives in memory: after an error or an app restart it is "idle",
// though files still wait to be read. Spec: the run shows as Paused.
test("D: a run that broke off shows as paused, also after a restart", { todo: "bug D" }, async () => {
  const boom = async () => { throw new Error("disk full"); };
  const { id, run, runner, make } = await setup({ files: [onDisk("a.md"), onDisk("t.mp3", { text: "media" })], knowledge: boom });
  await assert.rejects(run());
  assert.equal((await runner.status(id, "knowledge")).state, "paused");
  const { files } = await store.loadAgent(id);
  await store.saveDraft(id, { files: files.map((file) => (file.path === "t.mp3" ? { ...file, text: "media" } : file)) });
  assert.equal((await make().status(id, "knowledge")).state, "paused", "a fresh runner (app restart) sees the waiting file");
});

// F. Leave out only flags the file; it stays in feed "rag", so the Knowledge
// list shows the row again after a reload (the page dropped it on done).
test("F: a left-out Knowledge file is out of the Knowledge list after the run", { todo: "bug F" }, async () => {
  const { id, run } = await setup({ files: [onDisk("a.md"), onDisk("v.mp4", { text: "media" })], outcomes: { "/d/v.mp4": ["no-audio"] } });
  await run();
  const { files } = await store.loadAgent(id);
  await store.saveDraft(id, { files: decide(files, ["v.mp4"], "leave-out").files });
  assert.equal(last(await run()).type, "done");
  const listed = sourcesOf((await store.loadAgent(id)).files).map((source) => source.path);
  assert.deepEqual(listed, ["a.md"]);
});
