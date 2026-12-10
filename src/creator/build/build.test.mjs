import { test, after } from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createAgentStore } from "../agentStore.mjs";
import { CantExtract } from "../errors.mjs";
import { createLane } from "../sourceText/lane.mjs";
import { createSourceMemory } from "../sourceText/memory.mjs";
import { perFile } from "../sourceText/testing/perFileTranscriber.mjs";
import { decide, isBuilt } from "../workflows/gate.mjs";
import { createPhases } from "../workflows/phases.mjs";
import { createWorkflowRunner } from "../workflows/run.mjs";
import { createBuild } from "./build.mjs";

const home = await mkdtemp(join(tmpdir(), "agent-creator-build-"));
after(() => rm(home, { recursive: true, force: true }));
const store = createAgentStore({ home });

const readOriginal = async (path) => Buffer.from(`text of ${path}`);
const file = (path, feeds, fields = {}) => ({ path, name: path, size: 5, source: `/d/${path}`, feeds, ...fields });
const media = (path, feeds) => file(path, feeds, { text: "media" });

// `transcribe` may hang until aborted (`hang: true`) or fail for `fail` paths.
function makeBuild({ hang = false, fail = [], clock, seenOf = async () => null } = {}) {
  const calls = [];
  // `reached` resolves once a hanging file is being read, so Stop lands mid-read
  // (a fixed wait lost that race when the whole suite ran in parallel).
  let reach;
  const reached = new Promise((resolve) => (reach = resolve));
  const transcribe = (path, { signal }) => {
    calls.push(path);
    if (hang) return new Promise((_resolve, reject) => (signal.addEventListener("abort", () => reject(signal.reason), { once: true }), reach()));
    if (fail.includes(path)) return Promise.reject(new CantExtract(path, "no-audio"));
    return Promise.resolve({ text: `words of ${path}`, verdict: "ok" });
  };
  const built = [];
  const builder = (name) => async () => (built.push(name), {});
  const builders = { instructions: builder("instructions"), knowledge: builder("knowledge"), skills: builder("skills") };
  const memory = createSourceMemory({ store, readOriginal });
  const phases = createPhases({ store, memory, transcriber: perFile({ transcribe, probeDuration: async () => 30 }), builders, lane: createLane(), seenOf });
  return { build: createBuild({ store, phases, clock, seenOf }), phases, calls, built, reached };
}

async function agentWith(files) {
  const { id } = await store.createAgent();
  await store.saveDraft(id, { files });
  return id;
}

const collect = () => {
  const events = [];
  return { events, send: (type, data) => events.push({ type, ...data }) };
};
const tick = () => new Promise((resolve) => setTimeout(resolve, 20));

test("Build reads every category first, then builds them in order", async () => {
  const id = await agentWith([media("a.mp4", ["instructions"]), file("k.md", ["rag"])]);
  const { build, calls, built } = makeBuild();
  assert.deepEqual(await build.status(id), { state: "ready" });
  const { events, send } = collect();
  await build.run(id, { send });

  const steps = events.filter((e) => e.type === "category").map((e) => `${e.category}:${e.state}`);
  assert.deepEqual(steps, [
    "instructions:reading", "knowledge:reading", "skills:reading",
    "instructions:building", "instructions:done", "knowledge:building", "knowledge:done", "skills:done",
  ]);
  assert.deepEqual(calls, ["/d/a.mp4"]);
  assert.deepEqual(built, ["instructions", "knowledge"], "skills has no files: nothing to build");
  assert.ok(events.filter((e) => e.type === "file").every((e) => e.category), "file events carry their category");
  assert.equal(events.at(-1).type, "done");
  assert.ok(isBuilt(id, await store.loadAgent(id)));
  assert.equal((await build.status(id)).state, "built");
});

test("P8: after a whole Build each workflow it covered reports done, not idle", async () => {
  const id = await agentWith([file("i.md", ["instructions"]), file("k.md", ["rag"]), file("s.md", ["skill:x"])]);
  const { build, phases } = makeBuild();
  await build.run(id, {});
  const runner = createWorkflowRunner({ store, phases, seenOf: async () => null });
  for (const name of ["instructions", "knowledge", "skills"]) {
    assert.deepEqual(await runner.status(id, name), { state: "done" }, name);
  }
});

test("P4: the whole Build gives Home its one word: running step, n need you, paused, none when built", async () => {
  const record = async (id) => ({ ...(await store.loadAgent(id)), id });
  const id = await agentWith([file("a.md", ["instructions"]), media("t.mp3", ["rag"])]);
  const first = makeBuild({ hang: true });
  assert.equal(first.build.phase(await record(id)), null, "never started: no word");
  const running = first.build.run(id, {});
  await first.reached;
  assert.deepEqual(first.build.phase(await record(id)), { run: "transcribing" });
  first.build.stop(id);
  await assert.rejects(running);
  assert.deepEqual(makeBuild().build.phase(await record(id)), { run: "paused" }, "paused, also after a restart");

  const gated = await agentWith([media("a.mp4", ["instructions"])]);
  const { build } = makeBuild({ fail: ["/d/a.mp4"] });
  await build.run(gated, {});
  assert.deepEqual(build.phase(await record(gated)), { run: "gate", need: 1 });
  const { files } = await store.loadAgent(gated);
  await store.saveDraft(gated, { files: decide(files, ["a.mp4"], "leave-out").files });
  await build.run(gated, {});
  assert.equal(build.phase(await record(gated)), null, "built: the description comes back");
});

test("a finished Build keeps when it started and ended; built some other way has no times", async () => {
  const times = ["2026-12-01T10:00:00.000Z", "2026-12-01T10:00:01.000Z", "2026-12-01T10:00:02.000Z", "2026-12-01T10:00:03.000Z"];
  let tickAt = 0;
  const clock = () => new Date(times[Math.min(tickAt++, times.length - 1)]);
  const id = await agentWith([file("k.md", ["rag"])]);
  const { build } = makeBuild({ clock });
  await build.run(id, {});
  const status = await build.status(id);
  assert.equal(status.state, "built");
  assert.equal(status.startedAt, times[0]);
  assert.ok(status.endedAt > status.startedAt, "endedAt is after startedAt");

  const empty = await agentWith([]);
  assert.deepEqual(await build.status(empty), { state: "built" }, "nothing to build: no times");
});

test("the first finish gives the icon its bornAt and says born; a rebuild keeps it and says not born", async () => {
  const id = await agentWith([file("k.md", ["rag"])]);
  const { build } = makeBuild();
  const first = collect();
  await build.run(id, first);
  const { look, build: saved } = await store.loadAgent(id);
  assert.deepEqual(first.events.at(-1), { type: "done", born: true });
  assert.equal(look.bornAt, saved.endedAt, "born when the Build ended");
  assert.equal(look.seed, `p7:${id}`);

  const again = collect();
  await build.run(id, again);
  assert.deepEqual(again.events.at(-1), { type: "done", born: false });
  assert.equal((await store.loadAgent(id)).look.bornAt, look.bornAt, "written once");
});

test("G18: an original changed on disk since its read makes a built agent not built; only Build reads it again", async () => {
  let onDisk = "5:1";
  const id = await agentWith([file("k.md", ["rag"])]);
  const { build, built } = makeBuild({ seenOf: async () => onDisk });
  await build.run(id, {});
  assert.equal((await build.status(id)).state, "built");

  onDisk = "5:2";
  assert.deepEqual(await build.status(id), { state: "ready", changed: 1, changedPaths: ["k.md"] }, "the page sees the change on open");
  assert.deepEqual(built, ["knowledge"], "looking does not build");
  await build.run(id, {});
  assert.deepEqual(built, ["knowledge", "knowledge"], "the new text is built");
  assert.equal((await build.status(id)).state, "built");
});

test("a problem stops the Build at its category; fixing it and building again finishes", async () => {
  const id = await agentWith([media("a.mp4", ["instructions"]), file("k.md", ["rag"])]);
  const { build, built } = makeBuild({ fail: ["/d/a.mp4"] });
  const { events, send } = collect();
  await build.run(id, { send });
  const problems = events.find((e) => e.type === "problems");
  assert.equal(problems.category, "instructions");
  assert.deepEqual(problems.problems.map((p) => p.path), ["a.mp4"]);
  assert.deepEqual(built, [], "nothing is built past a problem");
  const status = await build.status(id);
  assert.equal(status.state, "stopped");
  assert.equal(status.problems[0].path, "a.mp4");

  const { files } = await store.loadAgent(id);
  await store.saveDraft(id, { files: decide(files, ["a.mp4"], "leave-out").files });
  await build.run(id, {});
  assert.equal((await build.status(id)).state, "built");
});

test("Stop pauses the whole Build; after a restart it is still paused and Resume skips done files", async () => {
  const id = await agentWith([file("a.md", ["instructions"]), media("t.mp3", ["rag"])]);
  const first = makeBuild({ hang: true });
  const running = first.build.run(id, {});
  await first.reached;
  assert.equal((await first.build.status(id)).state, "running");
  assert.equal(first.build.stop(id), true);
  await assert.rejects(running, { kind: "cancelled", cut: { path: "t.mp3", name: "t.mp3", elapsedSec: 0 } });
  const paused = await first.build.status(id);
  assert.equal(paused.state, "paused");
  assert.equal(paused.category, "knowledge");
  assert.deepEqual([paused.done, paused.total], [1, 2], "a.md has text, t.mp3 doesn't");
  assert.deepEqual(paused.plan.files.map((f) => [f.path, f.category, f.level ?? null]), [["a.md", "instructions", "ok"], ["t.mp3", "knowledge", null]]);

  const restarted = makeBuild();
  assert.deepEqual(await restarted.build.status(id), paused, "the same after a restart");
  const { events, send } = collect();
  await restarted.build.run(id, { send });
  assert.deepEqual(restarted.calls, ["/d/t.mp3"], "only the cut-off file is read again");
  const plans = events.filter((e) => e.type === "plan");
  assert.equal(plans.find((p) => p.category === "instructions").toDo, 0);
  assert.equal((await restarted.build.status(id)).state, "built");
});

test("a Build that broke off while the app quit reads as paused", async () => {
  const id = await agentWith([media("t.mp3", ["rag"])]);
  await store.saveDraft(id, { build: { state: "running", category: "knowledge", updatedAt: "x" } });
  const status = await makeBuild().build.status(id);
  assert.deepEqual([status.state, status.category, status.done, status.total], ["paused", "knowledge", 0, 1]);
});

test("the Build's first event is one plan of every file, without a category", async () => {
  const id = await agentWith([media("a.mp4", ["instructions"]), file("k.md", ["rag"]), file("s.md", ["skill:x"])]);
  const { build } = makeBuild();
  const { events, send } = collect();
  await build.run(id, { send });
  const first = events.find((e) => e.type === "plan");
  assert.equal(first.category, undefined);
  assert.deepEqual(first.files.map((f) => [f.path, f.category]), [["a.mp4", "instructions"], ["k.md", "knowledge"], ["s.md", "skills"]]);
});
