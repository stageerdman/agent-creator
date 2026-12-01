import { test, after } from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { askAgent } from "../engine/index.mjs";
import { fakeSpawn } from "../engine/testing/fakeSpawn.mjs";
import { createAgentStore } from "../creator/index.mjs";
import { createFakeEmbedder } from "../creator/knowledge/fakeEmbedder.mjs";
import { DEFAULT_INSTRUCTIONS } from "../creator/creatorPrompt.mjs";
import { createApp } from "./app.mjs";
import { parseSse } from "./testing/sse.mjs";

// The real server and creator over the fake CLI; every call's input is kept.
const asked = [];
const engine = {
  askAgent: (input, options) => {
    asked.push(input);
    return askAgent(input, { ...options, spawn: fakeSpawn("creator-patch") });
  },
};
const home = await mkdtemp(join(tmpdir(), "agent-creator-sketcher-"));
const store = createAgentStore({ home });
const server = createApp(engine, { store, embedder: createFakeEmbedder() }).listen(0);
const base = `http://localhost:${server.address().port}`;
after(async () => {
  server.close();
  await rm(home, { recursive: true, force: true });
});

const call = async (method, path, body) => {
  const response = await fetch(`${base}${path}`, { method, body: body === undefined ? undefined : JSON.stringify(body) });
  return { status: response.status, body: await response.json().catch(() => null) };
};
const chat = async (id) => {
  const response = await fetch(`${base}/api/agents/${id}/chat`, { method: "POST", body: JSON.stringify({ message: '{"name":"Rosa"}' }) });
  return parseSse(await response.text());
};

// Runs first: the other tests save Instructions in the same home.
test("read: the built-in Instructions until the user saves some", async () => {
  const { status, body } = await call("GET", "/api/sketcher/instructions");
  assert.equal(status, 200);
  assert.deepEqual(body, { text: DEFAULT_INSTRUCTIONS, isDefault: true });
});

test("save: kept on disk and read back; empty is refused and changes nothing", async () => {
  const saved = await call("PUT", "/api/sketcher/instructions", { text: "  You are the Sketcher. Be brief.\n" });
  assert.deepEqual(saved, { status: 200, body: { text: "You are the Sketcher. Be brief.", isDefault: false } });
  assert.deepEqual((await call("GET", "/api/sketcher/instructions")).body, saved.body);

  assert.equal((await call("PUT", "/api/sketcher/instructions", { text: " " })).status, 400);
  assert.equal((await call("PUT", "/api/sketcher/instructions", {})).status, 400);
  assert.equal((await call("GET", "/api/sketcher/instructions")).body.text, "You are the Sketcher. Be brief.");
});

test("use after save: the next turn runs on the new Instructions, in a fresh session", async () => {
  await call("PUT", "/api/sketcher/instructions", { text: "You are the Sketcher. Version one." });
  const { id } = (await call("POST", "/api/agents")).body;
  await chat(id);
  assert.match(asked.at(-1).systemPrompt, /^You are the Sketcher\. Version one\.\n\nHow you change the draft:/);
  await chat(id);
  assert.equal(asked.at(-1).resumeSessionId, "sess-1", "same Instructions: the session goes on");

  await call("PUT", "/api/sketcher/instructions", { text: "You are the Sketcher. Version two." });
  await chat(id);
  const turn = asked.at(-1);
  assert.match(turn.systemPrompt, /^You are the Sketcher\. Version two\./);
  assert.match(turn.systemPrompt, /<draft>\{/, "the draft block the app parses is always there");
  assert.equal(turn.resumeSessionId, undefined, "a session begun under old Instructions would keep them");
  assert.match(turn.message, /<earlier_chat>/, "the chat goes on in the fresh session");
});

test("use the original: DELETE forgets the saved text; saving the built-in text counts as the built-in", async () => {
  await call("PUT", "/api/sketcher/instructions", { text: "You are the Sketcher. Mine." });
  const reset = await call("DELETE", "/api/sketcher/instructions");
  assert.deepEqual(reset, { status: 200, body: { text: DEFAULT_INSTRUCTIONS, isDefault: true } });
  assert.deepEqual((await call("GET", "/api/sketcher/instructions")).body, reset.body);
  assert.equal((await call("DELETE", "/api/sketcher/instructions")).status, 200, "nothing saved: still fine");
  assert.equal((await call("PUT", "/api/sketcher/instructions", { text: DEFAULT_INSTRUCTIONS })).body.isDefault, true);
});

test("an agent chatted before prompts had ids resumes while the Instructions are the built-in ones", async () => {
  await rm(join(home, "sketcher"), { recursive: true });
  const { id } = await store.createAgent();
  await store.saveDraft(id, { sessionId: "old-session", chat: [{ who: "you", text: "hi" }, { who: "sketcher", text: "hello" }] });
  await chat(id);
  assert.equal(asked.at(-1).resumeSessionId, "old-session");
});

test("tools: each with a name and a one-line description", async () => {
  const { status, body } = await call("GET", "/api/sketcher/tools");
  assert.equal(status, 200);
  assert.deepEqual(body.map((tool) => tool.key), ["name", "persona", "instructions", "files", "rules", "list", "askFolder", "read", "build", "ready"]);
  assert.deepEqual(body.filter((tool) => tool.id).map((tool) => `${tool.id} ${tool.name}`), ["T1 List files", "T2 Browse Folder", "T3 Read a file", "T10 Propose a Build"]);
  for (const tool of body) {
    assert.ok(tool.name && tool.description, tool.key);
    assert.doesNotMatch(tool.description, /\n/);
  }
});
