// T2 Browse Folder over HTTP: the chat's card event, the card's answer,
// Take back and its Undo. Real server and creator over the fake CLI.

import { test, after } from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, mkdir, realpath, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { askAgent } from "../engine/index.mjs";
import { fakeSpawn } from "../engine/testing/fakeSpawn.mjs";
import { createAgentStore } from "../creator/index.mjs";
import { createFakeEmbedder } from "../creator/knowledge/fakeEmbedder.mjs";
import { createApp } from "./app.mjs";
import { parseSse } from "./testing/sse.mjs";

const engine = { askAgent: (input, options) => askAgent(input, { ...options, spawn: fakeSpawn("creator-patch") }) };
const home = await realpath(await mkdtemp(join(tmpdir(), "agent-creator-folders-")));
const server = createApp(engine, { store: createAgentStore({ home }), embedder: createFakeEmbedder() }).listen(0);
const base = `http://localhost:${server.address().port}`;
after(async () => {
  server.close();
  await rm(home, { recursive: true, force: true });
});

const send = (method, path, body) =>
  fetch(`${base}${path}`, { method, body: body === undefined ? undefined : JSON.stringify(body) });
const stream = async (method, path, body) => parseSse(await (await send(method, path, body)).text());
const named = (events, name) => events.filter((event) => event.event === name).map((event) => event.data);

test("ask → card event → yes scans the picked folder → take back → undo", async () => {
  const folder = join(home, "Courses");
  await mkdir(folder);
  await writeFile(join(folder, "intro.md"), "hello");
  const { id } = await (await send("POST", "/api/agents")).json();

  const chat = await stream("POST", `/api/agents/${id}/chat`, { message: '{"askFolder":{"why":"lessons","hint":"/tmp/Courses"}}' });
  const [{ card }] = named(chat, "card");
  assert.equal(card.state, "asking");
  assert.equal(card.hint, "/tmp/Courses");

  const answer = await stream("POST", `/api/agents/${id}/cards/${card.id}`, { answer: "yes", path: folder });
  assert.deepEqual(named(answer, "files").flatMap((batch) => batch.files.map((file) => file.path)), ["Courses/intro.md"]);
  const [done] = named(answer, "done");
  assert.equal(done.card.state, "granted");
  assert.deepEqual(done.card.receipt, { files: 1, media: 0, scans: 0, unreadable: 0 });

  const agent = await (await send("GET", `/api/agents/${id}`)).json();
  assert.deepEqual(agent.grants.map((grant) => [grant.name, grant.files]), [["Courses", 1]]);

  const back = await (await send("DELETE", `/api/agents/${id}/grants?path=${encodeURIComponent(folder)}`)).json();
  assert.deepEqual([back.removed, back.learned, back.grants], [1, 0, []]);

  const undo = named(await stream("POST", `/api/agents/${id}/grants`, { path: folder }), "done")[0];
  assert.equal(undo.receipt.files, 1);
});

test("a closed card can't be answered twice", async () => {
  const { id } = await (await send("POST", "/api/agents")).json();
  const chat = await stream("POST", `/api/agents/${id}/chat`, { message: '{"askFolder":{"why":"x","hint":"/tmp/A"}}' });
  const [{ card }] = named(chat, "card");
  assert.equal(named(await stream("POST", `/api/agents/${id}/cards/${card.id}`, { answer: "no" }), "done")[0].card.state, "denied");
  const again = await stream("POST", `/api/agents/${id}/cards/${card.id}`, { answer: "no" });
  assert.equal(named(again, "error")[0].kind, "bad-input");
});
