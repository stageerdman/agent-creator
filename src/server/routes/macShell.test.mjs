// G2's Mac file picker and G3's notification, through a fake osascript runner; no window opens.

import { test } from "node:test";
import assert from "node:assert/strict";
import { macShellRoutes, notify, pickFiles } from "./macShell.mjs";

// A route call with a JSON body → { status, body }.
async function call(route, body) {
  const req = (async function* () { if (body !== undefined) yield Buffer.from(JSON.stringify(body)); })();
  let status, data = "";
  const res = { writeHead: (s) => { status = s; }, end: (d) => { data = d; } };
  await route(req, res, { traceId: "t" });
  return { status, body: JSON.parse(data) };
}

test("G2. picked files come back with real paths, names and sizes", async () => {
  const run = async () => ({ code: 0, stdout: "/Users/me/Talks/a.mp4\n/Users/me/Module 2/notes.pdf\n", stderr: "" });
  const size = async (p) => (p.endsWith("a.mp4") ? 2_000_000_000 : 12);
  assert.deepEqual(await pickFiles({ run, size }), { files: [
    { path: "/Users/me/Talks/a.mp4", name: "a.mp4", size: 2_000_000_000 },
    { path: "/Users/me/Module 2/notes.pdf", name: "notes.pdf", size: 12 },
  ] });
});

test("G2. Cancel is a cancel; a broken dialog throws", async () => {
  assert.deepEqual(await pickFiles({ run: async () => ({ code: 1, stdout: "", stderr: "User canceled. (-128)" }) }), { cancelled: true });
  await assert.rejects(pickFiles({ run: async () => ({ code: 1, stdout: "", stderr: "Not allowed. (-1743)" }) }), /file dialog failed/);
});

test("F5. folders: one dialog takes files and folders both (JavaScript for Automation); Cancel prints nothing", async () => {
  const calls = [];
  const run = async (args) => (calls.push(args), { code: 0, stdout: "/Users/me/Talks\n/Users/me/a.pdf\n", stderr: "" });
  const picked = await pickFiles({ run, size: async () => 1, folders: true });
  assert.deepEqual(picked.files.map((f) => [f.path, f.name]), [["/Users/me/Talks", "Talks"], ["/Users/me/a.pdf", "a.pdf"]]);
  assert.equal(calls.length, 1);
  assert.deepEqual(calls[0].slice(0, 2), ["-l", "JavaScript"]);
  const script = calls[0].join("\n");
  assert.match(script, /canChooseFiles = true; panel\.canChooseDirectories = true; panel\.allowsMultipleSelection = true/);
  assert.deepEqual(await pickFiles({ run: async () => ({ code: 0, stdout: "", stderr: "" }), folders: true }), { cancelled: true });
});

test("F5. if the files-and-folders dialog can't open, the files-only one does", async () => {
  const calls = [];
  const run = async (args) => (calls.push(args), args[0] === "-l" ? { code: 1, stdout: "", stderr: "boom" } : { code: 0, stdout: "/x/a.pdf\n", stderr: "" });
  assert.deepEqual(await pickFiles({ run, size: async () => 5, folders: true }), { files: [{ path: "/x/a.pdf", name: "a.pdf", size: 5 }] });
  assert.equal(calls.length, 2);
  assert.ok(calls[1].join("\n").includes("choose file with multiple selections allowed"));
});

test("F5. the route asks for both only when the page says folders: true", async () => {
  const seen = [];
  const run = async (args) => (seen.push(args[0]), { code: 0, stdout: "/x/a.pdf\n", stderr: "" });
  const route = macShellRoutes({ inApp: true, run, size: async () => 5 })["POST /api/pick-files"];
  await call(route, { folders: true });
  await call(route);
  assert.deepEqual(seen, ["-l", "-e"]);
});

test("G2. outside the app the route opens nothing and says so", async () => {
  let ran = false;
  const r = await call(macShellRoutes({ inApp: false, run: async () => { ran = true; } })["POST /api/pick-files"]);
  assert.deepEqual(r, { status: 200, body: { app: false } });
  assert.equal(ran, false);
});

test("G2. inside the app the route opens the picker", async () => {
  const run = async () => ({ code: 0, stdout: "/x/a.pdf\n", stderr: "" });
  const r = await call(macShellRoutes({ inApp: true, run, size: async () => 5 })["POST /api/pick-files"]);
  assert.deepEqual(r.body, { files: [{ path: "/x/a.pdf", name: "a.pdf", size: 5 }] });
});

test("G3. the words go in as an argument, never into the script, and no sound is asked for", async () => {
  let args;
  assert.equal(await notify('Tony "x" needs you · 2 files', { run: async (a) => { args = a; return { code: 0, stdout: "", stderr: "" }; } }), true);
  assert.equal(args.at(-1), 'Tony "x" needs you · 2 files');
  assert.ok(args.slice(0, -1).every((a) => !a.includes("Tony") && !/sound/.test(a)));
});

test("G3. the route shows it only inside the app; empty words are refused", async () => {
  const ok = async () => ({ code: 0, stdout: "", stderr: "" });
  assert.deepEqual((await call(macShellRoutes({ inApp: true, run: ok })["POST /api/notify"], { text: "Tony is ready · 19 files" })).body, { shown: true });
  assert.deepEqual((await call(macShellRoutes({ inApp: false, run: ok })["POST /api/notify"], { text: "Tony is ready · 19 files" })).body, { shown: false });
  await assert.rejects(call(macShellRoutes({ inApp: true, run: ok })["POST /api/notify"], { text: " " }), /1–200/);
});
