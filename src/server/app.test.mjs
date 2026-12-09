import { test, after } from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, readdir, readFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createAgentStore } from "../creator/index.mjs";
import { askAgent, checkCli } from "../engine/index.mjs";
import { fakeSpawn } from "../engine/testing/fakeSpawn.mjs";
import { createApp } from "./app.mjs";
import { parseSse } from "./testing/sse.mjs";

// The real engine, with the CLI swapped for the fake per scenario.
let scenario = "stream-ok";
const engine = {
  askAgent: (input, options) => askAgent(input, { ...options, spawn: fakeSpawn(scenario) }),
  checkCli: () => checkCli({ binary: "claude", spawn: fakeSpawn("version") }),
};
// A temp home, so the usage these calls record never lands in the real one.
const store = createAgentStore({ home: await mkdtemp(join(tmpdir(), "app-")) });
const server = createApp(engine, { store }).listen(0);
const base = `http://localhost:${server.address().port}`;
after(() => server.close());

const post = (body) =>
  fetch(`${base}/api/ask`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });

test("POST /api/ask streams deltas then done with the session id", async () => {
  scenario = "stream-ok";
  const response = await post({ message: "hi" });
  assert.equal(response.headers.get("content-type"), "text/event-stream");
  const events = parseSse(await response.text());
  assert.deepEqual(events.map((e) => e.event), ["delta", "delta", "done"]);
  assert.equal(events.map((e) => e.data.text).slice(0, 2).join(""), "Echo: hi");
  assert.deepEqual(events[2].data, {
    text: "Echo: hi", sessionId: "sess-1", contextTokens: 15, contextWindow: 200000, usage: { inputTokens: 13, outputTokens: 2 },
  });
});

test("POST /api/ask turns a CLI failure into an error event with its kind", async () => {
  scenario = "stream-fail";
  const events = parseSse(await (await post({ message: "hi" })).text());
  assert.equal(events.length, 1);
  assert.equal(events[0].event, "error");
  assert.equal(events[0].data.kind, "failed");
  assert.equal(events[0].data.message, "Not logged in");
});

test("POST /api/ask rejects an empty message with 400", async () => {
  const response = await post({ message: "  " });
  assert.equal(response.status, 400);
  assert.match((await response.json()).error, /message/);
});

test("GET /api/health reports the CLI", async () => {
  const health = await (await fetch(`${base}/api/health`)).json();
  assert.deepEqual(health, { installed: true, binary: "claude", version: "9.9.9 (Claude Code)" });
});

test("GET / serves the page", async () => {
  const response = await fetch(`${base}/`);
  assert.equal(response.status, 200);
  const html = await response.text();
  assert.match(html, /<title>Agent Creator<\/title>/);
  assert.match(html, /href="\/new"/);
});

test("GET /settings serves the Settings page and every module it imports", async () => {
  const response = await fetch(`${base}/settings`);
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type"), /text\/html/);
  const html = await response.text();
  assert.match(html, /<title>Settings · Agent Creator<\/title>/);
  for (const name of ["settings", "home-button", "settings-corner"]) {
    const js = await fetch(`${base}/${name}.js`);
    assert.equal(js.status, 200, name);
    assert.match(js.headers.get("content-type"), /javascript/);
  }
});

test("GET /new serves the blank new-agent page", async () => {
  const response = await fetch(`${base}/new`);
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type"), /text\/html/);
  assert.match(await response.text(), /New agent · Agent Creator/);
});

test("GET /agents/:id serves a page, not raw JSON", async () => {
  const response = await fetch(`${base}/agents/some-agent`);
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type"), /text\/html/);
  const html = await response.text();
  assert.match(html, /Agent · Agent Creator/);
});

const SCREENS = ["/", "/agents/some-agent", "/new"];

// LAUNCH-GLASS: one background, defined once, linked first by every screen. No page sets its own
// html/body background or a glass override, so the first frame is the final one. The Mac window
// paints the same colour natively (src-tauri/src/main.rs, background_color 11,20,16).
test("every screen uses the one shared background token, and nothing else sets it", async () => {
  const css = await (await fetch(`${base}/app-background.css`)).text();
  assert.match(css, /:root \{ --field: #0B1410; \}/);
  assert.match(css, /html \{ background: var\(--field\); \}/);
  for (const path of SCREENS) {
    const html = await (await fetch(`${base}${path}`)).text();
    const head = html.slice(0, html.indexOf("<style>"));
    assert.match(head, /<link rel="stylesheet" href="\/app-background\.css">/, `${path} links it before its own styles`);
    assert.doesNotMatch(html, /^\s*(html|body|html, body)\s*\{[^}]*background/m, `${path} sets no html/body background`);
    assert.doesNotMatch(html, /--field:|--shadow:|html\.glass|classList\.(add|toggle)\(['"]glass/, `${path} has no own field or glass switch`);
  }
});

// The app's logo in the browser tab: the designed 16 and 32 px marks (design/logo/png), served as-is.
test("every page shows the app's logo as its favicon, byte for byte the designed mark", async () => {
  const logo = new URL("../../design/logo/png/", import.meta.url);
  for (const size of [16, 32]) {
    const res = await fetch(`${base}/favicon-${size}.png`);
    assert.equal(res.status, 200);
    assert.equal(res.headers.get("content-type"), "image/png");
    assert.deepEqual(Buffer.from(await res.arrayBuffer()), await readFile(new URL(`agent-creator-${size}.png`, logo)), `favicon-${size}.png matches the logo`);
  }
  assert.equal((await fetch(`${base}/favicon.ico`)).status, 200, "the browser's automatic /favicon.ico answers");
  for (const path of [...SCREENS, "/settings"]) {
    const head = (await (await fetch(`${base}${path}`)).text()).slice(0, 1000);
    for (const size of [16, 32]) assert.match(head, new RegExp(`<link rel="icon" type="image/png" sizes="${size}x${size}" href="/favicon-${size}.png">`), `${path} links the ${size} px mark`);
  }
});

// The one glass in the app is the floating Sketcher chat: a near-clear fill and a light blur. The likeness
// behind is 2px dots: a 24px blur wiped them out and the pane read as solid green in the Mac app.
test("only the Sketcher chat uses backdrop-filter, and it is clearly see-through", async () => {
  const pages = await Promise.all(SCREENS.map(async (p) => (await fetch(`${base}${p}`)).text()));
  const blurs = pages.join("\n").split("\n").filter(l => /backdrop-filter: (?!none)/.test(l) && !/^\s*@supports/.test(l));
  assert.ok(blurs.length > 0 && blurs.every(l => /^\s*#sketcher \{/.test(l)), "backdrop-filter only on #sketcher");
  const m = pages[2].match(/#sketcher \{ background: rgba\(232,239,224,\.(\d+)\); backdrop-filter: blur\((\d+)px\)/);
  assert.ok(m, "the chat's glass rule");
  assert.ok(Number(`.${m[1]}`) <= 0.05, `chat fill .${m[1]} is near clear`);
  assert.ok(Number(m[2]) >= 2 && Number(m[2]) <= 8, `blur ${m[2]}px softens a lit dot into a glow you can still place`);
  assert.match(pages[2], /#sketcher \{[^}]*-webkit-backdrop-filter: blur\(/, "WebKit (the Mac app) gets the blur too");
  assert.match(pages[2], /backdrop-filter: blur\(\d+px\)[^;]*brightness\(/, "the glass lifts what is behind it, so it reads over a near-black page");
  assert.match(pages[2], /background-image: linear-gradient\(180deg, rgba\(232,239,224,/, "a pale frost: the pane is lighter than the page");
});

// Reduce Transparency (Chromium's media query, Increase Contrast, or the Mac shell's mark): a solid panel.
test("with less transparency the Sketcher chat is a solid surface", async () => {
  const html = await (await fetch(`${base}/new`)).text();
  const solid = "#sketcher { background: #18211C; backdrop-filter: none; -webkit-backdrop-filter: none; }";
  assert.match(html, /@media \(prefers-reduced-transparency: reduce\), \(prefers-contrast: more\) \{\s*#sketcher \{ background: #18211C; backdrop-filter: none;/);
  assert.ok(html.includes(`html[data-reduce-transparency] ${solid}`), "the Mac shell's mark makes it solid");
  assert.ok(html.indexOf(`html[data-reduce-transparency] ${solid}`) > html.indexOf("@supports ((backdrop-filter"), "solid comes after the glass, so it wins");
});

test("GET serves the screens' scripts", async () => {
  for (const [path, type] of [["/agent-list.js", "javascript"], ["/firefly-gather.js", "javascript"], ["/firefly-orbit.js", "javascript"],["/fireflies-dna.js", "javascript"], ["/left-side.js", "javascript"]]) {
    const response = await fetch(`${base}${path}`);
    assert.equal(response.status, 200, path);
    assert.match(response.headers.get("content-type"), new RegExp(type), path);
  }
});

// Regression: a module was imported but not routed, so the page booted blank.
test("GET serves every script the pages import", async () => {
  const dir = new URL("./public/", import.meta.url);
  const sources = await Promise.all((await readdir(dir))
    .filter((f) => /\.(js|html)$/.test(f) && !f.includes(".test."))
    .map((f) => readFile(new URL(f, dir), "utf8")));
  const imported = new Set(sources.flatMap((src) => [...src.matchAll(/from\s+["']\.?(\/[\w-]+\.js)["']/g)].map((m) => m[1])));
  assert.ok(imported.size > 0);
  for (const path of imported) {
    assert.equal((await fetch(`${base}${path}`)).status, 200, path);
  }
});
