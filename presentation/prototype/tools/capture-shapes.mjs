// Prints the real API's JSON shapes (create, add files, get, list, capabilities, quality, leave)
// from the app's own server in-process, on a throwaway store. Used to keep the prototype's fake
// server honest. Run: node presentation/prototype/tools/capture-shapes.mjs <empty folder>
import { mkdirSync, rmSync } from "node:fs";
import { createApp } from "../../../src/server/app.mjs";
import { createAgentStore } from "../../../src/creator/agentStore.mjs";
import * as engine from "../../../src/engine/index.mjs";

const home = process.argv[2];
if (!home) throw new Error("usage: capture-shapes.mjs <empty folder>");
rmSync(home, { recursive: true, force: true }); mkdirSync(home, { recursive: true });
const server = createApp(engine, { store: createAgentStore({ home }) });
await new Promise((r) => server.listen(3506, r));
const base = "http://localhost:3506";
const call = async (method, path, body, raw) => {
  const r = await fetch(base + path, { method, headers: body && !raw ? { "content-type": "application/json" } : {}, body: raw ? body : body && JSON.stringify(body) });
  const t = await r.text();
  try { return { status: r.status, json: JSON.parse(t) }; } catch { return { status: r.status, text: t.slice(0, 400) }; }
};
const out = {};
out.create = await call("POST", "/api/agents");
const id = out.create.json.id;
out.files = await call("POST", `/api/agents/${id}/files`, { files: [
  { path: "life/talks/the-quiet-number.txt", size: 2000 }, { path: "life/books/slow-yes.md", size: 9000 },
  { path: "life/workshops/lisbon-workshop-2019.txt", size: 4000 }] });
out.source = await call("PUT", `/api/agents/${id}/sources?path=${encodeURIComponent("life/talks/the-quiet-number.txt")}`, "Never name a number first.", true);
out.get = await call("GET", `/api/agents/${id}`);
out.list = await call("GET", "/api/agents");
out.caps = await call("GET", `/api/agents/${id}/capabilities`);
out.quality = await call("GET", `/api/agents/${id}/quality`);
out.draft = await call("PUT", `/api/agents/${id}/draft?keep=1`, { name: "Ines Duarte" });
out.leave = await call("POST", `/api/agents/${id}/leave`, {});
out.build = await call("GET", `/api/agents/${id}/build`);
out.mock = await call("GET", "/mock/home/1");
out.instructions = await call("GET", "/api/sketcher/instructions");
out.tools = await call("GET", "/api/sketcher/tools");
out.usage = await call("GET", "/api/usage?range=30d");
console.log(JSON.stringify(out, null, 1));
server.close();
rmSync(home, { recursive: true, force: true });
