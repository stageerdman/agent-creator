// The presentation's loop video is served by the app: /loop plays it, and the MP4 answers byte
// ranges (WebKit, so Safari and the Mac window, plays an MP4 only from a server that does).
import { test, after } from "node:test";
import assert from "node:assert/strict";
import { mkdtemp } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createAgentStore } from "../creator/index.mjs";
import { createApp } from "./app.mjs";

const server = createApp({}, { store: createAgentStore({ home: await mkdtemp(join(tmpdir(), "loop-")) }) }).listen(0);
const base = `http://localhost:${server.address().port}`;
after(() => server.close());

test("GET /loop is a page that autoplays the loop, muted and looping", async () => {
  const res = await fetch(`${base}/loop`);
  assert.equal(res.status, 200);
  const html = await res.text();
  assert.match(html, /<video autoplay muted loop playsinline/);
  assert.match(html, /src="\/loop\/agent-creator_loop_30s_1080p\.mp4" type="video\/mp4"/);
});

test("the loop's MP4, WebM and poster are served", async () => {
  for (const [path, type] of [["agent-creator_loop_30s_1080p.mp4", "video/mp4"], ["agent-creator_loop_30s_1080p.webm", "video/webm"], ["agent-creator_loop_poster_1080p.png", "image/png"]]) {
    const res = await fetch(`${base}/loop/${path}`);
    assert.equal(res.status, 200, path);
    assert.equal(res.headers.get("content-type"), type, path);
    assert.ok((await res.arrayBuffer()).byteLength > 10000, path);
  }
});

test("the MP4 answers a byte range with 206 and just those bytes", async () => {
  const whole = Buffer.from(await (await fetch(`${base}/loop/agent-creator_loop_30s_1080p.mp4`)).arrayBuffer());
  const res = await fetch(`${base}/loop/agent-creator_loop_30s_1080p.mp4`, { headers: { range: "bytes=0-1" } });
  assert.equal(res.status, 206);
  assert.equal(res.headers.get("content-range"), `bytes 0-1/${whole.length}`);
  assert.deepEqual(Buffer.from(await res.arrayBuffer()), whole.subarray(0, 2));
  const tail = await fetch(`${base}/loop/agent-creator_loop_30s_1080p.mp4`, { headers: { range: "bytes=-100" } });
  assert.equal(tail.status, 206);
  assert.deepEqual(Buffer.from(await tail.arrayBuffer()), whole.subarray(whole.length - 100));
  const bad = await fetch(`${base}/loop/agent-creator_loop_30s_1080p.mp4`, { headers: { range: `bytes=${whole.length + 5}-` } });
  assert.equal(bad.status, 416);
});
