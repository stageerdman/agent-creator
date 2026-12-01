import { test } from "node:test";
import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";
import { createTranscriber, defaultParakeet, reasonFromOutput } from "./transcribe.mjs";
import { createLane } from "./lane.mjs";
import { keepEnds, progressFrom } from "./progress.mjs";

const FAKE = fileURLToPath(new URL("./testing/fakeParakeet.mjs", import.meta.url));

const transcriberFor = (scenario, options = {}) =>
  createTranscriber({
    parakeet: { command: process.execPath, prefixArgs: [FAKE, scenario] },
    probeDuration: async () => 15,
    ...options,
  });

const reasonOf = (promise) => promise.then(() => "none", (error) => error.reason);

test("a missing transcriber is no-transcriber", async () => {
  const transcriber = createTranscriber({ parakeet: { command: "/no/such/parakeet", prefixArgs: [] }, probeDuration: async () => 15 });
  assert.equal(await reasonOf(transcriber.transcribe("/x/a.mp3")), "no-transcriber");
  assert.equal(await reasonOf(transcriberFor("no-model").transcribe("/x/a.mp3")), "no-transcriber");
});

test("exit 0 with no JSON is unreadable-media; no stream in it is no-audio", async () => {
  assert.equal(await reasonOf(transcriberFor("no-json").transcribe("/x/a.mp3")), "unreadable-media");
  assert.equal(await reasonOf(transcriberFor("no-audio").transcribe("/x/clip.mp4")), "no-audio");
});

test("a hang is stopped as transcribe-timeout", async () => {
  const transcriber = transcriberFor("hang", { timeoutSecOf: () => 0.3 });
  assert.equal(await reasonOf(transcriber.transcribe("/x/a.mp3")), "transcribe-timeout");
});

test("no words is empty", async () => {
  assert.equal(await reasonOf(transcriberFor("empty").transcribe("/x/a.mp3")), "empty");
});

test("few words for the length is little-speech, low scores are low-confidence, both keep the copy", async () => {
  const few = await transcriberFor("few-words", { probeDuration: async () => 120 }).transcribe("/x/a.mp3");
  assert.deepEqual([few.verdict, few.text.includes("Hello.")], ["little-speech", true]);
  const low = await transcriberFor("low-confidence").transcribe("/x/a.mp3");
  assert.equal(low.verdict, "low-confidence");
});

test("good speech is ok: a header, then [mm:ss] paragraphs split at pauses", async () => {
  const { text, verdict, durationSec } = await transcriberFor("ok").transcribe("/x/lesson.mp3");
  assert.equal(verdict, "ok");
  assert.equal(durationSec, 15);
  const [header, facts, first, second] = text.trim().split("\n\n");
  assert.equal(header, "# lesson.mp3 — transcript");
  assert.match(facts, /^Length 00:15 · model parakeet/);
  assert.match(first, /^\[00:00\] Welcome .* need\.$/);
  assert.match(second, /^\[00:12\] Next we shape the dough\.$/);
});

test("the bar's percent reaches onProgress, rising only; a file with no bar still works", async () => {
  const seen = [];
  const { verdict } = await transcriberFor("progress").transcribe("/x/a.m4a", { onProgress: (fraction) => seen.push(fraction) });
  assert.equal(verdict, "ok");
  // Writes may merge in the pipe, so only the order and the last value are certain.
  assert.equal(seen.at(-1), 0.9);
  assert.deepEqual([...seen].sort((a, b) => a - b), seen);
  assert.equal((await transcriberFor("ok").transcribe("/x/a.m4a", { onProgress: () => assert.fail("no bar") })).verdict, "ok");
});

test("progressFrom reads the bar's own percent, the last in the text", () => {
  assert.equal(progressFrom("⠋ Processing 50% off.m4a... ━━ 7% 0:00:01"), 0.07);
  assert.equal(progressFrom("Transcribing 1 file(s)..."), null);
  assert.equal(progressFrom("━ 100%"), 1);
});

test("keepEnds keeps the start and the end of long output", () => {
  assert.equal(keepEnds("short"), "short");
  assert.equal(keepEnds("HEAD-middle-TAIL", { head: 4, tail: 4 }), "HEADTAIL");
});

test("Parakeet's wrapped output is matched whole", () => {
  assert.equal(reasonFromOutput("Output file does not\n   contain any stream"), "no-audio");
  assert.equal(reasonFromOutput("FFmpeg is not\ninstalled"), "no-transcriber");
});

test("the env names the transcriber; else the venv's python runs the module", () => {
  assert.deepEqual(defaultParakeet({ AGENT_CREATOR_PARAKEET: "/bin/p" }), { command: "/bin/p", prefixArgs: [] });
  assert.deepEqual(defaultParakeet({}, "/h"), { command: "/h/dev/transcriber/.venv/bin/python", prefixArgs: ["-m", "parakeet_mlx.cli"] });
});

test("the lane never runs two tasks at once and says who holds it", async () => {
  const lane = createLane();
  let running = 0;
  let most = 0;
  const task = async () => {
    most = Math.max(most, ++running);
    await new Promise((resolve) => setTimeout(resolve, 10));
    running--;
  };
  const first = lane.run("Ada", task);
  const failing = lane.run("Bo", async () => {
    throw new Error("boom");
  });
  const third = lane.run("Cy", task);
  await new Promise((resolve) => setImmediate(resolve));
  assert.equal(lane.busyWith(), "Ada");
  await Promise.all([first, failing.catch(() => {}), third]);
  assert.equal(most, 1);
  assert.equal(lane.busyWith(), null);
});
