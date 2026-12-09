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
import { decide } from "./gate.mjs";
import { createWorkflowRunner, phaseOf } from "./run.mjs";

const home = await mkdtemp(join(tmpdir(), "agent-creator-workflow-"));
after(() => rm(home, { recursive: true, force: true }));
const store = createAgentStore({ home });

const DISK = { "/d/a.md": "alpha", "/d/b.md": "beta" };
const readOriginal = async (path) => (path in DISK ? Buffer.from(DISK[path]) : Promise.reject(new Error("ENOENT")));
const file = (path, fields = {}) => ({ path, name: path, size: 5, source: `/d/${path}`, feeds: ["rag"], ...fields });

// `outcomes[path]`: a list of answers in turn: "ok" | a doubtful verdict | a CantExtract reason.
function fakeTranscriber(outcomes = {}) {
  const calls = [];
  const transcribe = async (path) => {
    calls.push(path);
    const answer = outcomes[path]?.shift() ?? "ok";
    if (["ok", "little-speech", "low-confidence"].includes(answer)) return { text: `words of ${path}`, verdict: answer };
    throw new CantExtract(path, answer);
  };
  return perFile({ calls, transcribe, probeDuration: async () => 60 });
}

async function setup({ files, outcomes, seenOf = async () => "5:1" }) {
  const { id } = await store.createAgent();
  await store.saveDraft(id, { files });
  const transcriber = fakeTranscriber(outcomes);
  const built = [];
  const builders = { knowledge: async (agent) => (built.push(agent), { built: true }), instructions: async () => ({}), skills: async () => ({ textReady: true }) };
  const memory = createSourceMemory({ store, readOriginal });
  const runner = createWorkflowRunner({ store, memory, transcriber, builders, lane: createLane(), seenOf });
  const run = async (agent = id) => {
    const events = [];
    await runner.run(agent, "knowledge", { send: (type, data) => events.push({ type, ...data }) });
    return events;
  };
  return { id, runner, run, transcriber, built, memory };
}

const last = (events) => events.at(-1);

test("a clean run reads, transcribes and builds; the same feed again builds nothing", async () => {
  const { id, run, transcriber, built, runner } = await setup({ files: [file("a.md"), file("talk.mp3", { text: "media" })] });
  const events = await run();
  assert.deepEqual(events[0], {
    type: "plan", toDo: 2, alreadyText: 0,
    files: [{ path: "a.md", name: "a.md", kind: "text" }, { path: "talk.mp3", name: "talk.mp3", kind: "audio", durationSec: 60 }],
  });
  assert.deepEqual(events.filter((e) => e.type === "file").map((e) => `${e.path}:${e.step}`),
    ["a.md:reading", "a.md:done", "talk.mp3:transcribing", "talk.mp3:done"]);
  assert.equal(last(events).type, "done");
  assert.deepEqual(built, [id]);
  assert.equal(await store.readText(id, "sources/talk.mp3.txt"), "words of /d/talk.mp3");
  assert.deepEqual(await runner.status(id, "knowledge"), { state: "done" });

  const again = await run();
  assert.equal(again[0].toDo, 0, "Continue skips files that are done");
  assert.deepEqual(last(again), { type: "done", unchanged: true });
  assert.equal(transcriber.calls.length, 1);
  assert.equal(built.length, 1);
});

test("the same files on another agent are built there too", async () => {
  const files = [file("a.md", { text: "ok", seen: "5:1" })];
  const first = await setup({ files });
  const second = await setup({ files });
  await first.run();
  await second.run();
  assert.equal(first.built.length + second.built.length, 2);
});

test("a failed file stops at the gate and nothing is built; leaving it out lets Continue go on", async () => {
  const { id, run, built, transcriber } = await setup({
    files: [file("a.md"), file("v.mp4", { text: "media" })], outcomes: { "/d/v.mp4": ["no-audio"] },
  });
  const events = await run();
  const { problems } = last(events);
  assert.equal(last(events).type, "problems");
  assert.deepEqual(problems.map((p) => [p.path, p.reason]), [["v.mp4", "no-audio"]]);
  assert.equal(built.length, 0);

  const { files } = await store.loadAgent(id);
  await store.saveDraft(id, { files: decide(files, ["v.mp4"], "leave-out").files });
  assert.equal(last(await run()).type, "done");
  assert.equal(transcriber.calls.length, 1, "a left-out file is not read again");
});

test("a doubtful file shows the start of its copy; keep clears it", async () => {
  const { id, run } = await setup({ files: [file("t.mp3", { text: "media" })], outcomes: { "/d/t.mp3": ["low-confidence"] } });
  const { problems } = last(await run());
  assert.equal(problems[0].start, "words of /d/t.mp3");
  const { files } = await store.loadAgent(id);
  await store.saveDraft(id, { files: decide(files, ["t.mp3"], "keep").files });
  assert.equal(last(await run()).type, "done");
});

test("one timeout retries at the back of the queue; two make a problem", async () => {
  const { run, transcriber } = await setup({
    files: [file("a.mp3", { text: "media" }), file("b.mp3", { text: "media" }), file("c.mp3", { text: "media" })],
    outcomes: { "/d/a.mp3": ["transcribe-timeout"], "/d/c.mp3": ["transcribe-timeout", "transcribe-timeout"] },
  });
  const events = await run();
  assert.deepEqual(transcriber.calls, ["/d/a.mp3", "/d/b.mp3", "/d/c.mp3", "/d/a.mp3", "/d/c.mp3"]);
  assert.deepEqual(last(events).problems.map((p) => [p.path, p.reason]), [["c.mp3", "transcribe-timeout"]]);
});

test("G15: all media files of a run go to the transcriber in one batch, so the model loads once", async () => {
  const files = ["a.mp3", "b.mp4", "c.m4a"].map((name) => file(name, { text: "media" }));
  const { run, transcriber } = await setup({ files });
  const batches = [];
  const transcribeAll = transcriber.transcribeAll;
  transcriber.transcribeAll = (items, options) => (batches.push(items.map((item) => item.path)), transcribeAll(items, options));
  assert.equal(last(await run()).type, "done");
  assert.deepEqual(batches, [["/d/a.mp3", "/d/b.mp4", "/d/c.m4a"]]);
});

test("12 media files with no transcriber: one try, one grouped problem", async () => {
  const files = Array.from({ length: 12 }, (_, i) => file(`v${i}.mp4`, { text: "media" }));
  const outcomes = { "/d/v0.mp4": ["no-transcriber"] };
  const { run, transcriber } = await setup({ files, outcomes });
  const { problems } = last(await run());
  assert.equal(transcriber.calls.length, 1);
  assert.equal(problems.length, 1);
  assert.equal(problems[0].paths.length, 12);
});

test("a changed original is read again", async () => {
  let seen = "5:1";
  const { run } = await setup({ files: [file("a.md")], seenOf: async () => seen });
  await run();
  assert.equal((await run())[0].toDo, 0);
  seen = "6:2";
  assert.equal((await run())[0].toDo, 1);
});

test("G18: a workflow whose original changed on disk shows paused with `changed`, not idle", async () => {
  let seen = "5:1";
  const { id, run, runner, built } = await setup({ files: [file("a.md")], seenOf: async () => seen });
  await run();
  const restarted = createWorkflowRunner({ store, builders: {}, seenOf: async () => seen });
  assert.deepEqual(await restarted.status(id, "knowledge"), { state: "done" });
  seen = "6:2";
  const status = await restarted.status(id, "knowledge");
  assert.deepEqual([status.state, status.changed, status.done, status.total], ["paused", 1, 0, 1]);
  assert.equal(built.length, 1, "looking does not build");
  await run();
  assert.equal((await runner.status(id, "knowledge")).state, "done");
});

test("the status mid-run shows each file's step", async () => {
  let release;
  const gate = new Promise((resolve) => (release = resolve));
  const { id, runner } = await setup({ files: [file("t.mp3", { text: "media" })] });
  const slow = { transcribe: async () => (await gate, { text: "x", verdict: "ok" }), probeDuration: async () => 40 };
  const memory = createSourceMemory({ store, readOriginal });
  const live = createWorkflowRunner({ store, memory, transcriber: perFile(slow), builders: { knowledge: async () => ({}) }, lane: createLane(), seenOf: async () => null });
  const running = live.run(id, "knowledge", {});
  await new Promise((resolve) => setTimeout(resolve, 20));
  const now = await live.status(id, "knowledge");
  assert.equal(now.state, "running");
  assert.equal(now.files["t.mp3"].step, "transcribing");
  assert.equal(now.files["t.mp3"].etaSec, 5);
  release();
  await running;
  assert.equal((await live.status(id, "knowledge")).state, "done");
  assert.deepEqual(await runner.status(id, "skills"), { state: "idle" });
});

// A media file whose transcription waits until the caller's signal aborts.
function hangingRunner(id) {
  const memory = createSourceMemory({ store, readOriginal });
  // `reached` resolves once the hanging file is being read, so a test stops it
  // mid-read and not before (a fixed wait lost that race when the suite ran on load).
  let reach;
  const reached = new Promise((resolve) => (reach = resolve));
  const transcribe = (_path, { signal }) => new Promise((_resolve, reject) => {
    signal.addEventListener("abort", () => reject(signal.reason), { once: true });
    reach();
  });
  const runner = createWorkflowRunner({ store, memory, transcriber: perFile({ transcribe, probeDuration: async () => 40 }), builders: { knowledge: async () => ({}) }, lane: createLane(), seenOf: async () => null });
  return Object.assign(runner, { reached });
}
const tick = () => new Promise((resolve) => setTimeout(resolve, 20));

test("a watcher leaving does not stop the run; stop does, and the run is paused", async () => {
  const { id } = await setup({ files: [file("a.md"), file("t.mp3", { text: "media" })] });
  const live = hangingRunner(id);
  const watcher = new AbortController();
  const running = live.run(id, "knowledge", { signal: watcher.signal });
  await live.reached;
  watcher.abort();
  await tick();
  assert.equal((await live.status(id, "knowledge")).state, "running");

  assert.equal(live.stop(id, "knowledge"), true);
  await assert.rejects(running, { kind: "cancelled", cut: { path: "t.mp3", name: "t.mp3", elapsedSec: 0 } });
  assert.deepEqual(await live.status(id, "knowledge"), {
    state: "paused", done: 1, total: 2, cut: { path: "t.mp3", name: "t.mp3", elapsedSec: 0 },
    plan: { files: [{ path: "a.md", name: "a.md", kind: "text", level: "ok" }, { path: "t.mp3", name: "t.mp3", kind: "audio" }] },
  });
  assert.equal(live.stop(id, "knowledge"), false, "nothing left to stop");
});

test("transcribing events name the file and carry progress, from 0 as the lane picks it", async () => {
  const { id } = await setup({ files: [file("t.mp3", { text: "media" })] });
  const transcribe = async (_path, { onProgress }) => (onProgress(0.4), onProgress(0.9), { text: "x", verdict: "ok" });
  const memory = createSourceMemory({ store, readOriginal });
  const live = createWorkflowRunner({ store, memory, transcriber: perFile({ transcribe, probeDuration: async () => 40 }), builders: { knowledge: async () => ({}) }, lane: createLane(), seenOf: async () => null });
  const events = [];
  await live.run(id, "knowledge", { send: (type, data) => type === "file" && events.push(data) });
  assert.deepEqual(events.map((e) => [e.name, e.step, e.progress]),
    [["t.mp3", "transcribing", 0], ["t.mp3", "transcribing", 0.4], ["t.mp3", "transcribing", 0.9], ["t.mp3", "done", undefined]]);
});

test("W2: while the speech model downloads, transcribing events say model getting until the first percent", async () => {
  const { id } = await setup({ files: [file("t.mp3", { text: "media" })] });
  const transcribe = async (_path, { onProgress }) => (onProgress(0.4), { text: "x", verdict: "ok" });
  const transcriber = { ...perFile({ transcribe, probeDuration: async () => 40 }), modelReady: () => false };
  const live = createWorkflowRunner({ store, memory: createSourceMemory({ store, readOriginal }), transcriber, builders: { knowledge: async () => ({}) }, lane: createLane(), seenOf: async () => null });
  const events = [];
  await live.run(id, "knowledge", { send: (type, data) => type === "file" && data.step === "transcribing" && events.push(data) });
  assert.deepEqual(events.map((e) => [e.progress, e.model]), [[0, "getting"], [0.4, undefined]]);
});

test("P8: a finished agent is done after a restart (idle where nothing feeds it); a new file makes it paused", async () => {
  const { id, run, runner } = await setup({ files: [file("a.md")] });
  await run();
  const restarted = hangingRunner(id);
  assert.deepEqual(await restarted.status(id, "knowledge"), { state: "done" });
  assert.deepEqual(await restarted.status(id, "skills"), { state: "idle" });
  const { files } = await store.loadAgent(id);
  await store.saveDraft(id, { files: [...files, file("b.md")] });
  assert.equal((await restarted.status(id, "knowledge")).state, "paused");
  assert.equal((await runner.status(id, "knowledge")).state, "paused", "a remembered done gives way to new files");
});

test("F1.3: phase gives Home's one word: transcribing mid-run, paused after Stop and after a restart, gate with need, null when built", async () => {
  const { id } = await setup({ files: [file("a.md"), file("t.mp3", { text: "media" })] });
  const record = () => store.loadAgent(id).then((r) => ({ ...r, id }));
  assert.equal(hangingRunner(id).phase(await record()), null, "nothing read, nothing run: the description stays");
  const live = hangingRunner(id);
  const running = live.run(id, "knowledge", {});
  await live.reached;
  assert.deepEqual(live.phase(await record()), { run: "transcribing" });
  live.stop(id, "knowledge");
  await running.catch(() => {});
  assert.deepEqual(live.phase(await record()), { run: "paused" });
  assert.deepEqual(hangingRunner(id).phase(await record()), { run: "paused" }, "after a quit: 1 of 2 have text");

  const gate = await setup({ files: [file("v.mp4", { text: "media" })], outcomes: { "/d/v.mp4": ["no-audio"] } });
  await gate.run();
  assert.deepEqual(gate.runner.phase({ ...(await store.loadAgent(gate.id)), id: gate.id }), { run: "gate", need: 1 });

  const done = await setup({ files: [file("a.md")] });
  await done.run();
  assert.equal(done.runner.phase({ ...(await store.loadAgent(done.id)), id: done.id }), null, "done: the description comes back");
});

test("F1.3: phaseOf names the step: reading, waiting, building", () => {
  assert.deepEqual(phaseOf({ state: "running", files: {}, doing: "reading" }), { run: "reading" });
  assert.deepEqual(phaseOf({ state: "running", files: {}, doing: "waiting" }), { run: "waiting" });
  assert.deepEqual(phaseOf({ state: "running", files: {}, building: true, doing: "transcribing" }), { run: "building" });
  assert.deepEqual(phaseOf({ state: "running", files: {} }), { run: "reading" });
  assert.equal(phaseOf(undefined, { state: "idle" }), null);
  assert.equal(phaseOf(undefined, { state: "paused", done: 0, total: 3 }), null, "never read: not a paused run");
});
