import { test, after } from "node:test";
import assert from "node:assert/strict";
import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { basename, join } from "node:path";
import { askAgent } from "../engine/index.mjs";
import { fakeSpawn } from "../engine/testing/fakeSpawn.mjs";
import { createAgentStore } from "../creator/index.mjs";
import { createFakeEmbedder } from "../creator/knowledge/fakeEmbedder.mjs";
import { perFile } from "../creator/sourceText/testing/perFileTranscriber.mjs";
import { createApp } from "./app.mjs";
import { parseSse } from "./testing/sse.mjs";

// The user's bug: the AI put one MP4 in the system prompt, nothing was
// transcribed, and the agent could be created and talked to at once. Here the
// real creator and routes run over a temp store; the Sketcher is the fake CLI
// (the chat message's JSON becomes its patch), the persona writer answers a
// fixed block, and the transcriber is a fake that records every call.
const home = await mkdtemp(join(tmpdir(), "agent-creator-build-"));
const store = createAgentStore({ home: join(home, "store") });
const PERSONA = 'Written. <persona>{"persona":"You are the speaker.","context":"You gave a talk."}</persona>';
const engine = {
  askAgent: (input, options) =>
    input.message.includes("<source name=")
      ? (options.onDelta?.(PERSONA), Promise.resolve({ text: PERSONA, sessionId: "s" }))
      : askAgent(input, { ...options, spawn: fakeSpawn("creator-patch") }),
};

// `hang`: file names whose transcription waits until the Build is stopped.
function fakeTranscriber(hang = []) {
  const calls = [];
  return perFile({
    calls,
    probeDuration: async () => 60,
    async transcribe(path, { signal } = {}) {
      calls.push(basename(path));
      if (hang.includes(basename(path))) {
        await new Promise((_, reject) => signal.addEventListener("abort", () => reject(signal.reason), { once: true }));
      }
      return { text: `Spoken words of ${basename(path)}.`, verdict: "ok" };
    },
  });
}

const servers = [];
function serve(transcriber) {
  const server = createApp(engine, { store, embedder: createFakeEmbedder(), transcriber }).listen(0);
  servers.push(server);
  const base = `http://localhost:${server.address().port}`;
  const call = (method, path, body) =>
    fetch(`${base}${path}`, { method, headers: { "content-type": "application/json" }, body: body === undefined ? undefined : JSON.stringify(body) });
  const json = async (method, path, body) => (await call(method, path, body)).json();
  const sse = async (method, path, body) => parseSse(await (await call(method, path, body)).text());
  return { server, call, json, sse };
}
after(async () => {
  for (const server of servers) server.closeAllConnections(), server.close();
  await rm(home, { recursive: true, force: true });
});

async function mp4(name) {
  const source = join(home, "drop", name);
  await mkdir(join(source, ".."), { recursive: true });
  await writeFile(source, "fake video");
  return { path: name, size: 10, source };
}

async function agentWithMp4s(app, names) {
  const { id } = await app.json("POST", "/api/agents");
  await app.json("PUT", `/api/agents/${id}/draft`, { name: "Speaker" });
  await app.json("POST", `/api/agents/${id}/files`, { files: await Promise.all(names.map(mp4)) });
  return id;
}

test("an MP4 the AI puts in the instructions is only placed: no transcription, no create, no talk until Build", async () => {
  const transcriber = fakeTranscriber();
  const app = serve(transcriber);
  const id = await agentWithMp4s(app, ["talk.mp4"]);

  const routed = await app.sse("POST", `/api/agents/${id}/chat`, { message: '{"files":{"talk.mp4":"instructions"}}' });
  assert.deepEqual(routed.find((e) => e.event === "allocate").data, { file: "talk.mp4", section: "system-prompt" });
  assert.deepEqual(transcriber.calls, [], "placing a file reads nothing");
  assert.equal((await app.call("POST", `/api/agents/${id}/save`)).status, 409, "create is locked until built");
  assert.equal((await app.json("GET", `/api/agents/${id}/build`)).state, "ready");

  const proposed = await app.sse("POST", `/api/agents/${id}/chat`, { message: '{"build":{"why":"Your talk is ready to read."}}' });
  assert.deepEqual(proposed.find((e) => e.event === "build-card").data.card, { why: "Your talk is ready to read." });
  assert.deepEqual(transcriber.calls, [], "the AI can only propose a Build, never start one");

  const built = await app.sse("POST", `/api/agents/${id}/build`);
  assert.deepEqual(transcriber.calls, ["talk.mp4"]);
  assert.ok(built.some((e) => e.event === "category" && e.data.category === "instructions" && e.data.state === "done"));
  assert.equal(built.at(-1).event, "done");
  assert.equal((await app.json("GET", `/api/agents/${id}/build`)).state, "built");
  assert.equal((await app.call("POST", `/api/agents/${id}/save`)).status, 200);
});

test("one-card build: a built draft talks before Finish; its talk, times and savedAt are kept", async () => {
  const app = serve(fakeTranscriber());
  const id = await agentWithMp4s(app, ["talk.mp4"]);
  await app.sse("POST", `/api/agents/${id}/chat`, { message: '{"files":{"talk.mp4":"instructions"}}' });
  assert.equal((await app.call("POST", `/api/agents/${id}/talk`, { message: "hi" })).status, 400, "no talk before built");

  await app.sse("POST", `/api/agents/${id}/build`);
  const build = await app.json("GET", `/api/agents/${id}/build`);
  assert.equal(build.state, "built");
  assert.ok(build.startedAt <= build.endedAt, "startedAt and endedAt are ISO stamps in order");

  const talked = await app.sse("POST", `/api/agents/${id}/talk`, { message: "hi", from: "test-ground" });
  assert.equal(talked.at(-1).event, "done");
  const draft = await app.json("GET", `/api/agents/${id}`);
  assert.equal(draft.isDraft, true);
  assert.equal(draft.savedAt, undefined, "not saved yet");
  assert.deepEqual(draft.talk.map((t) => t.who), ["you", "agent"]);
  assert.ok(draft.talk.every((t) => !Number.isNaN(Date.parse(t.at))), "every talk entry carries `at`");

  assert.equal((await app.call("POST", `/api/agents/${id}/save`)).status, 200);
  const saved = await app.json("GET", `/api/agents/${id}`);
  assert.ok(Date.parse(saved.savedAt) >= Date.parse(build.endedAt));
  assert.deepEqual(saved.talk, draft.talk, "the talk stays after Finish");
  await app.call("POST", `/api/agents/${id}/save`);
  assert.equal((await app.json("GET", `/api/agents/${id}`)).savedAt, saved.savedAt, "savedAt is the first save");
});

test("Stop pauses the whole Build on disk; after a restart Resume skips the files already read", async () => {
  const first = fakeTranscriber(["b.mp4"]);
  const app = serve(first);
  const id = await agentWithMp4s(app, ["a.mp4", "b.mp4"]);
  await app.sse("POST", `/api/agents/${id}/chat`, { message: '{"files":{"/":"instructions"}}' });

  const running = app.sse("POST", `/api/agents/${id}/build`);
  while (!first.calls.includes("b.mp4")) await new Promise((resolve) => setTimeout(resolve, 5));
  assert.deepEqual(await app.json("POST", `/api/agents/${id}/build/stop`), { stopped: true });
  assert.equal((await running).at(-1).event, "error", "the stream ends with the stop");
  assert.equal((await app.json("GET", `/api/agents/${id}/build`)).state, "paused");

  // The app quits and opens again: the pause is read back from disk.
  const second = fakeTranscriber();
  const reopened = serve(second);
  assert.equal((await reopened.json("GET", `/api/agents/${id}/build`)).state, "paused");
  assert.equal((await reopened.call("POST", `/api/agents/${id}/save`)).status, 409, "still locked while paused");

  const resumed = await reopened.sse("POST", `/api/agents/${id}/build`);
  assert.equal(resumed.at(-1).event, "done");
  assert.deepEqual(second.calls, ["b.mp4"], "a.mp4 was read before the stop");
  assert.equal((await reopened.call("POST", `/api/agents/${id}/save`)).status, 200);
});
