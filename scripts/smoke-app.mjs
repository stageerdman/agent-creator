// Smoke check of a running app (the installed .app's own server, or npm start):
// every page and every script it pulls in answers, and each screen's API
// answers for a throwaway draft built the two ways New agent takes files
// (drop: files + bytes; Select Folder: scan of a folder on disk). The draft is
// deleted at the end. Usage: node scripts/smoke-app.mjs [baseUrl]
// (default http://localhost:3517, the port the .app tries first).

import { fileURLToPath } from "node:url";

const BASE = (process.argv[2] ?? "http://localhost:3517").replace(/\/$/, "");
const FOLDER = fileURLToPath(new URL("../principles/", import.meta.url));
const results = [];

async function check(label, path, init) {
  try {
    const res = await fetch(BASE + path, init);
    const body = await res.text();
    results.push({ label, path, ok: res.ok, status: res.status });
    return { ok: res.ok, body };
  } catch (error) {
    results.push({ label, path, ok: false, status: error.cause?.code ?? error.message });
    return { ok: false, body: "" };
  }
}

const send = (method, data) => ({ method, headers: { "content-type": "application/json" }, body: JSON.stringify(data) });

// Local scripts and styles a page or module names: src/href, `from './x.js'`, `import('./x.js')`.
function localRefs(text) {
  const refs = new Set();
  for (const m of text.matchAll(/(?:src|href)="(\/?[\w./-]+\.(?:js|css))"|(?:from|import\()\s*['"](\.?\/[\w./-]+\.js)['"]/g)) {
    refs.add("/" + (m[1] ?? m[2]).replace(/^\.?\//, ""));
  }
  return refs;
}

async function checkPage(label, path, seen) {
  const page = await check(label, path);
  const queue = [...localRefs(page.body)];
  while (queue.length) {
    const ref = queue.shift();
    if (seen.has(ref)) continue;
    seen.add(ref);
    const mod = await check(`${label} · ${ref}`, ref);
    queue.push(...localRefs(mod.body));
  }
}

async function dropDraft() {
  const id = JSON.parse((await check("New agent · create draft (drop)", "/api/agents", { method: "POST" })).body || "{}").id;
  if (!id) return null;
  const at = `/api/agents/${encodeURIComponent(id)}`;
  await check("New agent · drop: list files", `${at}/files`, send("POST", { files: [{ path: "smoke/notes.md", size: 12 }] }));
  await check("New agent · drop: file bytes", `${at}/sources?path=smoke%2Fnotes.md`, { method: "PUT", body: "Smoke notes." });
  return id;
}

async function pickDraft() {
  const id = JSON.parse((await check("New agent · create draft (pick)", "/api/agents", { method: "POST" })).body || "{}").id;
  if (!id) return null;
  const scan = await check("New agent · Select Folder: scan", `/api/agents/${encodeURIComponent(id)}/scan`, send("POST", { paths: [FOLDER] }));
  if (!/event: done/.test(scan.body)) results.push({ label: "New agent · scan finished with done", path: FOLDER, ok: false, status: scan.body.slice(-200) });
  return id;
}

async function checkAgentScreens(id, seen) {
  const at = `/api/agents/${encodeURIComponent(id)}`;
  await checkPage("Agent page", `/agents/${encodeURIComponent(id)}`, seen);
  await check("Sketch · agent", at);
  await check("Sketch · system prompt", `${at}/system-prompt`);
  await check("Sketch · skills", `${at}/skills`);
  await check("Sketch · capabilities", `${at}/capabilities`);
  await check("Know · knowledge", `${at}/knowledge`);
  await check("Know · sources", `${at}/knowledge/sources`);
  await check("Know · files", `${at}/sections/knowledge/files`);
  await check("Talk · talks", `${at}/talks`);
  await check("Talk · start a talk", `${at}/talks`, { method: "POST" });
  await check("Identity · keep look", `${at}/look`, send("PUT", { seed: "smoke", traits: { warmth: 0.5 } }));
  await check("Share · quality", `${at}/quality`);
  await check("Share · context", `${at}/context`);
}

async function main() {
  const seen = new Set();
  await checkPage("Home", "/", seen);
  await check("Home · agents", "/api/agents");
  await checkPage("New agent", "/new", seen);
  await checkPage("Settings", "/settings", seen);
  await check("Settings · instructions", "/api/sketcher/instructions");
  await check("Settings · tools", "/api/sketcher/tools");

  const drafts = [await dropDraft(), await pickDraft()].filter(Boolean);
  if (drafts[0]) await checkAgentScreens(drafts[0], seen);
  for (const id of drafts) await check("Cleanup · delete draft", `/api/agents/${encodeURIComponent(id)}`, { method: "DELETE" });

  for (const r of results) console.log(`${r.ok ? "ok  " : "FAIL"} ${r.status}  ${r.label}  ${r.path}`);
  const failed = results.filter((r) => !r.ok).length;
  console.log(`\n${results.length - failed} ok, ${failed} failed against ${BASE}`);
  process.exitCode = failed ? 1 : 0;
}

await main();
