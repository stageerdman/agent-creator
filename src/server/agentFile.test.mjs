import { test, after } from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createAgentStore } from "../creator/index.mjs";
import { createFakeEmbedder } from "../creator/knowledge/fakeEmbedder.mjs";
import { createApp } from "./app.mjs";

// No AI call is made by export or import: an engine that refuses is enough.
const engine = { askAgent: () => Promise.reject(new Error("no AI here")), checkCli: async () => ({}) };
const home = await mkdtemp(join(tmpdir(), "agent-creator-agentfile-server-"));
const store = createAgentStore({ home });
const server = createApp(engine, { store, embedder: createFakeEmbedder() }).listen(0);
const base = `http://localhost:${server.address().port}`;
after(async () => {
  server.close();
  await rm(home, { recursive: true, force: true });
});

const importFile = async (bytes, query = "") => {
  const response = await fetch(`${base}/api/agents/import${query}`, { method: "POST", body: bytes });
  return { status: response.status, body: await response.json() };
};

test("export downloads a .agent zip; import answers 409 on a clash, 200 with keep-both, 400 on a broken file", async () => {
  const { id } = await store.createAgent();
  await store.saveDraft(id, { draft: { name: "Grace", persona: "", instructions: "", description: "", status: "draft" } });
  await store.writeText(id, "system-prompt.md", "You are Grace.");

  const response = await fetch(`${base}/api/agents/${id}/export`);
  assert.equal(response.status, 200);
  assert.equal(response.headers.get("content-type"), "application/zip");
  assert.equal(response.headers.get("content-disposition"), 'attachment; filename="grace.agent"');
  const bytes = Buffer.from(await response.arrayBuffer());

  assert.deepEqual(await importFile(bytes), { status: 409, body: { clash: { name: "Grace", existingId: id } } });
  const kept = await importFile(bytes, "?clash=keep-both");
  assert.equal(kept.status, 200);
  assert.equal(kept.body.agent.draft.name, "Grace (2)");
  assert.equal((await importFile(Buffer.from("junk"))).status, 400);
  assert.equal((await fetch(`${base}/api/agents/nope00000000/export`)).status, 404);

  // Preview reads, never writes: the clash shows, no third agent appears.
  const before = (await store.listAgents()).length;
  const preview = await fetch(`${base}/api/agents/import/preview`, { method: "POST", body: bytes });
  assert.equal(preview.status, 200);
  const seen = await preview.json();
  assert.equal(seen.name, "Grace");
  assert.deepEqual(seen.sources, []);
  assert.equal(seen.skills, 0);
  assert.equal(seen.photo, null);
  assert.deepEqual(seen.clash, { name: "Grace", existingId: id });
  assert.equal((await store.listAgents()).length, before);
  assert.equal((await fetch(`${base}/api/agents/import/preview`, { method: "POST", body: "junk" })).status, 400);

  // Outside the Mac app the page downloads the file itself.
  assert.deepEqual(await (await fetch(`${base}/api/agents/${id}/export-save`, { method: "POST" })).json(), { app: false });
});

test("in the Mac app export-save asks where with the Save dialog and writes the file there", async () => {
  const saved = [];
  const answers = [{ code: 0, stdout: "/Users/me/Downloads/grace.agent\n", stderr: "" }, { code: 1, stdout: "", stderr: "User canceled. (-128)" }];
  const run = async (args) => { assert.equal(args.at(-1), "grace.agent"); return answers.shift(); };
  const appServer = createApp(engine, { store, embedder: createFakeEmbedder(), shell: { inApp: true, run, save: async (path, bytes) => saved.push([path, bytes.length]) } }).listen(0);
  try {
    const { id } = (await store.listAgents()).find((a) => a.draft.name === "Grace");
    const url = `http://localhost:${appServer.address().port}/api/agents/${id}/export-save`;
    const made = await (await fetch(url, { method: "POST" })).json();
    assert.equal(made.name, "grace.agent");
    assert.equal(saved.length, 1);
    assert.equal(saved[0][1], made.size);
    assert.deepEqual(await (await fetch(url, { method: "POST" })).json(), { cancelled: true });
    assert.equal(saved.length, 1);
  } finally {
    appServer.close();
  }
});
