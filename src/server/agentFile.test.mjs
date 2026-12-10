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
});
