import { test, after } from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, readdir, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createAgentStore } from "../creator/index.mjs";
import { createFakeEmbedder } from "../creator/knowledge/fakeEmbedder.mjs";
import { EXIF_TEXT, fakeJpeg } from "../creator/face/fakeJpeg.mjs";
import { createApp } from "./app.mjs";

// The real creator over a temp folder; the face needs no AI, so no engine.
const home = await mkdtemp(join(tmpdir(), "agent-creator-face-"));
const server = createApp({}, { store: createAgentStore({ home }), embedder: createFakeEmbedder() }).listen(0);
const base = `http://localhost:${server.address().port}`;
after(async () => {
  server.close();
  await rm(home, { recursive: true, force: true });
});

const send = (method, path, { body, type = "application/json" } = {}) =>
  fetch(`${base}${path}`, { method, headers: { "content-type": type }, body: type === "image/jpeg" ? body : JSON.stringify(body) });
const json = async (...args) => (await send(...args)).json();
// Named, so the next create doesn't reuse it as an untouched agent.
const newAgent = async () => {
  const { id } = await json("POST", "/api/agents");
  await send("PUT", `/api/agents/${id}/draft`, { body: { name: `Agent ${id}` } });
  return id;
};
const putPhoto = (id, bytes) => send("PUT", `/api/agents/${id}/face`, { body: bytes, type: "image/jpeg" });

test("a photo is kept, served cached without its EXIF, and shown on every read", async () => {
  const id = await newAgent();
  const { photo } = await (await putPhoto(id, fakeJpeg())).json();
  assert.match(photo, new RegExp(`^/api/agents/${id}/face\\.jpg\\?v=[0-9a-f]{8}$`));

  const served = await fetch(`${base}${photo}`);
  assert.equal(served.headers.get("content-type"), "image/jpeg");
  assert.match(served.headers.get("cache-control"), /max-age=31536000, immutable/);
  const bytes = Buffer.from(await served.arrayBuffer());
  assert.deepEqual(bytes, fakeJpeg({ exif: false }));
  assert.ok(!bytes.includes(EXIF_TEXT));

  assert.equal((await json("GET", `/api/agents/${id}`)).photo, photo);
});

test("a new photo gets a new version; removing it brings back the fireflies", async () => {
  const id = await newAgent();
  const first = (await (await putPhoto(id, fakeJpeg())).json()).photo;
  const second = (await (await putPhoto(id, fakeJpeg({ pad: 10 }))).json()).photo;
  assert.notEqual(first, second);
  const { look } = await json("GET", `/api/agents/${id}`);

  assert.deepEqual(await json("DELETE", `/api/agents/${id}/face`), { photo: null });
  const after = await json("GET", `/api/agents/${id}`);
  assert.equal(after.photo, null);
  assert.deepEqual(after.look, look);
  assert.equal((await fetch(`${base}/api/agents/${id}/face.jpg`)).status, 404);
  assert.ok(!(await readdir(join(home, "agents", id))).includes("face.jpg"));
});

test("a photo the server check refuses is 400 and keeps nothing", async () => {
  const id = await newAgent();
  assert.equal((await putPhoto(id, fakeJpeg({ width: 600 }))).status, 400);
  assert.equal((await putPhoto(id, Buffer.from("not a jpeg"))).status, 400);
  assert.equal((await putPhoto(id, fakeJpeg({ pad: 2 * 1024 * 1024 }))).status, 400);
  assert.equal((await json("GET", `/api/agents/${id}`)).photo, null);
});

test("a chosen sitting changes the seed only; no seed is refused", async () => {
  const id = await newAgent();
  const photo = (await (await putPhoto(id, fakeJpeg())).json()).photo;
  assert.deepEqual(await json("PUT", `/api/agents/${id}/face`, { body: { seed: "p7:sitting" } }), { seed: "p7:sitting" });
  const agent = await json("GET", `/api/agents/${id}`);
  assert.equal(agent.look.seed, "p7:sitting");
  assert.equal(agent.look.firstSeed, `p7:${id}`);
  assert.equal(agent.photo, photo);
  assert.equal((await send("PUT", `/api/agents/${id}/face`, { body: {} })).status, 400);
  assert.equal((await send("PUT", `/api/agents/${id}/face`, { body: { seed: "x".repeat(201) } })).status, 400);
});

test("the soul lists the persona's ideas, untagged", async () => {
  const id = await newAgent();
  assert.deepEqual(await json("GET", `/api/agents/${id}/soul`), { dna: [], ideas: [], tagged: false });
  const text = "## Core Mental Models\n### Model 1: Focus wins\n## Values and Anti-Patterns\n**What I pursue**: Truth. Kindness.";
  await send("PUT", `/api/agents/${id}/system-prompt`, { body: { text } });
  const soul = await json("GET", `/api/agents/${id}/soul`);
  assert.deepEqual(soul.ideas.map((idea) => idea.text), ["Focus wins", "Truth.", "Kindness."]);
  assert.equal(soul.tagged, false);
});

test("an unknown agent is 404 on every face route", async () => {
  for (const [method, path] of [["GET", "face.jpg"], ["DELETE", "face"], ["GET", "soul"]]) {
    assert.equal((await send(method, `/api/agents/000000000000/${path}`)).status, 404);
  }
  assert.equal((await putPhoto("000000000000", fakeJpeg())).status, 404);
});
