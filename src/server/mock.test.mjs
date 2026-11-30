// The mock routes are read-only: demo import files and illustrated faces.
// The 25 Nov demo set (/mock/demo, /mock/agents) is gone; nothing reads it.

import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createApp } from "./app.mjs";
import { createAgentStore } from "../creator/index.mjs";
import { createFakeEmbedder } from "../creator/knowledge/fakeEmbedder.mjs";

let server, base, home;

before(async () => {
  home = await mkdtemp(join(tmpdir(), "ac-mock-"));
  const engine = { checkCli: async () => ({ installed: true }) };
  server = createApp(engine, { store: createAgentStore({ home }), embedder: createFakeEmbedder() });
  await new Promise((resolve) => server.listen(0, resolve));
  base = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
  await new Promise((resolve) => server.close(resolve));
  await rm(home, { recursive: true, force: true });
});

const get = async (path) => {
  const res = await fetch(base + path);
  return { status: res.status, type: res.headers.get("content-type"), body: res.headers.get("content-type")?.includes("json") ? await res.json() : await res.text() };
};

test("the 25 Nov demo routes are gone", async () => {
  for (const path of ["/mock/demo", "/mock/agents", "/mock/agents/rex"]) assert.equal((await get(path)).status, 404, path);
});

test("GET /mock/imports lists the three demo files and serves each", async () => {
  const { body } = await get("/mock/imports");
  assert.deepEqual(body, ["Juno.agent.zip", "Marcus.agent.zip", "Old coach.agent.zip"]);
  assert.equal((await get(`/mock/imports/${encodeURIComponent("Old coach.agent.zip")}`)).body.valid, false);
  assert.equal((await get("/mock/imports/Juno.agent.zip")).body.name, "Juno");
});

test("GET /mock/faces serves an SVG and refuses odd names", async () => {
  const face = await get("/mock/faces/rex-portrait.svg");
  assert.equal(face.status, 200);
  assert.match(face.type, /svg/);
  assert.match(face.body, /^<svg/);
  assert.equal((await get("/mock/faces/..%2Fapp.mjs")).status, 404);
});

test("mock routes are read-only", async () => {
  const res = await fetch(`${base}/mock/imports`, { method: "POST" });
  assert.equal(res.status, 404);
});

test("the home demo sets still serve 0, 1, 10 and 50 agents", async () => {
  for (const n of [0, 1, 10, 50]) assert.equal((await get(`/mock/home/${n}`)).body.length, n);
});
