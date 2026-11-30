import { test, after } from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { askAgent, checkCli } from "../engine/index.mjs";
import { fakeSpawn } from "../engine/testing/fakeSpawn.mjs";
import { createAgentStore } from "../creator/index.mjs";
import { createFakeEmbedder } from "../creator/knowledge/fakeEmbedder.mjs";
import { createApp } from "./app.mjs";
import { parseSse } from "./testing/sse.mjs";

// The real server end to end: Sketcher, test-ground and conversation turns
// each land under their own source and agent in GET /api/usage.
let scenario = "creator-patch";
const engine = {
  askAgent: (input, options) => askAgent(input, { ...options, spawn: fakeSpawn(scenario) }),
  checkCli: () => checkCli({ binary: "claude", spawn: fakeSpawn("version") }),
};
const home = await mkdtemp(join(tmpdir(), "agent-creator-usage-"));
const servers = [];
const start = () => {
  const server = createApp(engine, { store: createAgentStore({ home }), embedder: createFakeEmbedder() }).listen(0);
  servers.push(server);
  return `http://localhost:${server.address().port}`;
};
after(async () => {
  servers.forEach((server) => server.close());
  await rm(home, { recursive: true, force: true });
});

const call = async (base, method, path, body) => {
  const response = await fetch(`${base}${path}`, {
    method,
    headers: { "content-type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  return { status: response.status, text: await response.text() };
};
const json = async (...args) => JSON.parse((await call(...args)).text);

test("each turn counts under its source and agent, and survives a restart", async () => {
  const base = start();
  const id = (await json(base, "POST", "/api/agents")).id;
  scenario = "creator-patch";
  parseSse((await call(base, "POST", `/api/agents/${id}/chat`, { message: '{"name":"Tony","persona":"You are loud."}' })).text);
  await json(base, "PUT", `/api/agents/${id}/system-prompt`, { text: "You are Tony." });
  await json(base, "POST", `/api/agents/${id}/save`);
  scenario = "talk-used";
  await call(base, "POST", `/api/agents/${id}/talk`, { message: "{}", from: "test-ground" });
  await call(base, "POST", `/api/agents/${id}/talk`, { message: "{}" });

  const report = await json(start(), "GET", "/api/usage?range=today");
  assert.equal(report.range, "today");
  assert.equal(report.bySource.sketcher.calls, 1);
  assert.equal(report.bySource["test-ground"].calls, 1);
  assert.equal(report.bySource.conversations.calls, 1);
  assert.equal(report.total.calls, 3);
  assert.equal(report.total.estimatedCalls, 0, "the fake CLI reports its tokens");
  assert.equal(report.total.outputTokens, 6);
  const [agent] = report.byAgent;
  assert.deepEqual([agent.agentId, agent.name, agent.calls], [id, "Tony", 3]);
  assert.equal(report.byDay.length, 1);
});

test("an unknown range is a 400", async () => {
  const response = await call(start(), "GET", "/api/usage?range=1y");
  assert.equal(response.status, 400);
  assert.match(JSON.parse(response.text).error, /range/);
});

test("a talk from somewhere unknown is a 400", async () => {
  const base = start();
  const response = await call(base, "POST", "/api/agents/0123456789ab/talk", { message: "hi", from: "elsewhere" });
  assert.equal(response.status, 400);
});
