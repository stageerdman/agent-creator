import { test, after } from "node:test";
import assert from "node:assert/strict";
import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createAgentStore } from "../creator/index.mjs";
import { CantExtract } from "../creator/errors.mjs";
import { createFakeEmbedder } from "../creator/knowledge/fakeEmbedder.mjs";
import { perFile } from "../creator/sourceText/testing/perFileTranscriber.mjs";
import { createApp } from "./app.mjs";
import { parseSse } from "./testing/sse.mjs";
import { ClaudeCliError } from "../engine/index.mjs";
import { tinyPdf } from "../creator/sourceText/testing/tinyPdf.mjs";

// The real creator over a temp store and real files on disk; a fake
// transcriber (its answers per file name) and embedder; never the engine.
const home = await mkdtemp(join(tmpdir(), "agent-creator-workflows-"));
const answers = {};
const calls = [];
const transcriber = perFile({
  probeDuration: async () => 90,
  async transcribe(path) {
    calls.push(path);
    const answer = answers[path] ?? "ok";
    if (answer === "boom") throw new Error("parakeet exploded at /secret/path");
    if (answer !== "ok" && answer !== "low-confidence") throw new CantExtract(path, answer);
    return { text: `Spoken words of ${path}.`, verdict: answer };
  },
});
// The fake Claude for Read with Claude: `claude.says` is its reply, "fail" a CLI failure.
const claude = { says: "", calls: [] };
const engine = {
  async runClaude(input) {
    claude.calls.push(input);
    if (claude.says === "fail") throw new ClaudeCliError("failed", "Not logged in at /secret/path");
    return { text: claude.says, sessionId: "s", usage: { inputTokens: 5, outputTokens: 7 } };
  },
};
const server = createApp(engine, { store: createAgentStore({ home: join(home, "store") }), embedder: createFakeEmbedder(), transcriber }).listen(0);
const base = `http://localhost:${server.address().port}`;
after(async () => {
  server.close();
  await rm(home, { recursive: true, force: true });
});

const call = (method, path, body) => fetch(`${base}${path}`, {
  method, headers: { "content-type": "application/json" }, body: body === undefined ? undefined : JSON.stringify(body),
});
const json = async (method, path, body) => {
  const response = await call(method, path, body);
  return { status: response.status, body: await response.json() };
};
const run = async (id, name = "knowledge") => parseSse(await (await call("POST", `/api/agents/${id}/workflows/${name}`)).text());
const last = (events) => events.at(-1);

async function onDisk(path, text, size = text.length) {
  const source = join(home, "drop", path);
  await mkdir(join(source, ".."), { recursive: true });
  await writeFile(source, text);
  return { path, size, source };
}

async function agentWith(...files) {
  const { id } = (await json("POST", "/api/agents")).body;
  await json("POST", `/api/agents/${id}/sections/knowledge/files`, { files });
  return id;
}

test("a clean Knowledge run reads text, transcribes media and builds knowledge.md", async () => {
  const id = await agentWith(await onDisk("tea.md", "Green tea steeps two minutes."), await onDisk("talk.mp3", "fake audio"));
  const events = await run(id);
  assert.equal(events[0].event, "plan");
  assert.deepEqual(events[0].data.files.map((file) => [file.path, file.kind]), [["tea.md", "text"], ["talk.mp3", "audio"]]);
  assert.equal(last(events).event, "done");
  const { text } = (await json("GET", `/api/agents/${id}/knowledge`)).body;
  assert.match(text, /Green tea steeps two minutes\./);
  assert.match(text, /Spoken words of .*talk\.mp3\./);
  assert.deepEqual((await json("GET", `/api/agents/${id}/workflows/knowledge`)).body, { state: "done" });
});

test("a failed file stops at Problems; leave out, undo and leave out again let it go on", async () => {
  const bad = await onDisk("mute.mp4", "fake video");
  answers[bad.source] = "no-audio";
  const id = await agentWith(await onDisk("a.md", "Alpha."), bad);
  const stopped = last(await run(id));
  assert.equal(stopped.event, "problems");
  assert.deepEqual(stopped.data.problems.map((problem) => [problem.path, problem.reason]), [["mute.mp4", "no-audio"]]);
  assert.equal((await json("GET", `/api/agents/${id}/workflows/knowledge`)).body.state, "stopped");

  const decide = (body) => json("POST", `/api/agents/${id}/sources/decide`, body);
  assert.deepEqual((await decide({ path: "mute.mp4", fix: "leave-out" })).body, { changed: ["mute.mp4"] });
  assert.deepEqual((await decide({ paths: ["mute.mp4"], fix: "undo" })).body, { changed: ["mute.mp4"] });
  assert.equal(last(await run(id)).event, "problems", "undone, the file stops the run again");
  await decide({ path: "mute.mp4", fix: "leave-out" });
  assert.equal(last(await run(id)).event, "done");
});

test("fix text: the user's words become the copy and clear the problem", async () => {
  const bad = await onDisk("hum.mp3", "fake audio");
  answers[bad.source] = "empty";
  const id = await agentWith(bad);
  assert.equal(last(await run(id)).event, "problems");
  const fixed = await json("PATCH", `/api/agents/${id}/knowledge/sources?path=hum.mp3`, { text: "What the hum says." });
  assert.equal(fixed.status, 200);
  assert.equal(last(await run(id)).event, "done");
  assert.match((await json("GET", `/api/agents/${id}/knowledge`)).body.text, /What the hum says\./);
});

test("a doubtful transcript can be kept", async () => {
  const unsure = await onDisk("mumble.mp3", "fake audio");
  answers[unsure.source] = "low-confidence";
  const id = await agentWith(unsure);
  const { problems } = last(await run(id)).data;
  assert.equal(problems[0].level, "doubtful");
  assert.match(problems[0].start, /Spoken words/);
  await json("POST", `/api/agents/${id}/sources/decide`, { path: "mumble.mp3", fix: "keep" });
  assert.equal(last(await run(id)).event, "done");
});

test("a file over 50 MB reaches the transcriber by its path on disk", async () => {
  const big = await onDisk("lecture.mp4", "fake video", 60_000_000);
  const id = await agentWith(big);
  assert.equal(last(await run(id)).event, "done");
  assert.ok(calls.includes(big.source));
});

test("a crash shows plain words, never the exception's text", async () => {
  const broken = await onDisk("crash.mp3", "fake audio");
  answers[broken.source] = "boom";
  const id = await agentWith(broken);
  const error = last(await run(id));
  assert.equal(error.event, "error");
  assert.equal(error.data.message, "The workflow stopped: something went wrong.");
  assert.doesNotMatch(JSON.stringify(error.data), /secret|exploded/);
});

// A scanned PDF stopped at Problems, with Claude not called yet.
async function scannedAgent(name) {
  const scan = await onDisk(name, tinyPdf([{ image: true }]));
  const id = await agentWith(scan);
  const before = claude.calls.length;
  const { problems } = last(await run(id)).data;
  assert.deepEqual([problems[0].reason, problems[0].fixes[0]], ["scanned-pdf", "read-with-claude"]);
  assert.equal(claude.calls.length, before, "Claude reads only on the user's fix");
  const readIt = async () => (await json("POST", `/api/agents/${id}/sources/decide`, { path: name, fix: "read-with-claude" })).body;
  return { id, scan, readIt };
}

test("read with Claude: a good read is metered, clears the problem and feeds Knowledge", async () => {
  const { id, scan, readIt } = await scannedAgent("menu.pdf");
  claude.says = "Here it is. <pdf-text>Lunch is soup and bread.</pdf-text>";
  assert.deepEqual(await readIt(), { changed: ["menu.pdf"] });
  assert.equal(claude.calls.at(-1).readFolder, join(scan.source, ".."));
  assert.match(claude.calls.at(-1).message, /menu\.pdf/);
  const usage = (await json("GET", "/api/usage?range=today")).body;
  assert.equal(usage.bySource.sketcher.calls, claude.calls.length, "every read is counted as the Sketcher's");
  assert.equal(last(await run(id)).event, "done");
  assert.match((await json("GET", `/api/agents/${id}/knowledge`)).body.text, /Lunch is soup and bread\./);
});

test("read with Claude: no words back leaves the problem with its reason", async () => {
  const { id, readIt } = await scannedAgent("blank.pdf");
  claude.says = "<pdf-text></pdf-text>";
  const answer = await readIt();
  assert.deepEqual(answer.changed, []);
  assert.equal(answer.problem.reason, "scanned-pdf");
  assert.equal(last(await run(id)).data.problems[0].reason, "scanned-pdf");
});

test("read with Claude: a CLI failure changes nothing and says so plainly", async () => {
  const { id, readIt } = await scannedAgent("locked.pdf");
  claude.says = "fail";
  const answer = await readIt();
  assert.deepEqual(answer.changed, []);
  assert.match(answer.error, /Nothing changed/);
  assert.doesNotMatch(JSON.stringify(answer), /secret|logged/);
  assert.equal(last(await run(id)).data.problems[0].reason, "scanned-pdf");
});

test("read with Claude: only for one scanned PDF, never on an ok file", async () => {
  const id = await agentWith(await onDisk("c.md", "Gamma."));
  const decide = (body) => json("POST", `/api/agents/${id}/sources/decide`, body);
  assert.equal((await decide({ path: "c.md", fix: "read-with-claude" })).status, 400);
  assert.equal((await decide({ paths: ["c.md", "d.md"], fix: "read-with-claude" })).status, 400);
  assert.equal((await decide({ path: "nope.pdf", fix: "read-with-claude" })).status, 400);
});

test("bad requests are 400, unknown agents 404", async () => {
  const id = await agentWith(await onDisk("b.md", "Beta."));
  assert.equal((await call("POST", `/api/agents/${id}/workflows/nope`)).status, 400);
  assert.equal((await json("GET", `/api/agents/${id}/workflows/nope`)).status, 400);
  assert.equal((await json("POST", `/api/agents/${id}/sources/decide`, { fix: "keep" })).status, 400);
  assert.equal((await json("POST", `/api/agents/${id}/sources/decide`, { path: "b.md", fix: "burn" })).status, 400);
  assert.equal((await json("POST", `/api/agents/${id}/sources/decide`, { path: "b.md", fix: "keep" })).status, 400, "an ok file can't be kept");
  assert.equal((await call("POST", "/api/agents/0123456789ab/workflows/knowledge")).status, 404);
  assert.equal((await json("POST", `/api/agents/${id}/workflows/nope/stop`)).status, 400);
});

test("stop with no run going says so", async () => {
  const id = await agentWith(await onDisk("s.md", "Sigma."));
  assert.deepEqual((await json("POST", `/api/agents/${id}/workflows/knowledge/stop`)).body, { stopped: false });
});
