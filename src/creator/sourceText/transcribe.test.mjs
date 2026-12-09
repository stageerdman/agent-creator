import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { createTranscriber, defaultParakeet, modelCacheDir, reasonForFile, reasonFromOutput } from "./transcribe.mjs";
import { positionOf } from "./parakeetRun.mjs";
import { createLane } from "./lane.mjs";
import { keepEnds, progressFrom } from "./progress.mjs";

const FAKE = fileURLToPath(new URL("./testing/fakeParakeet.mjs", import.meta.url));

const transcriberFor = (scenario, options = {}) =>
  createTranscriber({
    parakeet: { command: process.execPath, prefixArgs: [FAKE, scenario] },
    probeDuration: async () => 15,
    prepareSound: async (path) => ({ path }),
    ...options,
  });

const reasonOf = (promise) => promise.then(() => "none", (error) => error.reason);

test("a missing transcriber is no-transcriber", async () => {
  const transcriber = createTranscriber({ parakeet: { command: "/no/such/parakeet", prefixArgs: [] }, probeDuration: async () => 15, prepareSound: async (path) => ({ path }) });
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

test("W2: offline before the model is on disk is needs-internet; modelReady looks in the Hugging Face cache", () => {
  assert.equal(reasonFromOutput("Error loading model: LocalEntryNotFoundError: cannot find the requested files"), "needs-internet");
  assert.equal(reasonFromOutput("Error loading model: Max retries exceeded with url"), "needs-internet");
  assert.equal(reasonFromOutput("Error loading model: bad weights"), "no-transcriber");
  assert.equal(modelCacheDir({ HF_HUB_CACHE: "/c" }), "/c/models--mlx-community--parakeet-tdt-0.6b-v3");
  assert.equal(modelCacheDir({ HF_HOME: "/h" }), "/h/hub/models--mlx-community--parakeet-tdt-0.6b-v3");
  assert.equal(modelCacheDir({}, "/u"), "/u/.cache/huggingface/hub/models--mlx-community--parakeet-tdt-0.6b-v3");
  const seen = [];
  const t = createTranscriber({ parakeet: { command: "x", prefixArgs: [] }, env: { HF_HUB_CACHE: "/c" }, exists: (p) => (seen.push(p), false) });
  assert.equal(t.modelReady(), false);
  assert.deepEqual(seen, ["/c/models--mlx-community--parakeet-tdt-0.6b-v3"]);
});

test("Parakeet's wrapped output is matched whole", () => {
  assert.equal(reasonFromOutput("Output file does not\n   contain any stream"), "no-audio");
  assert.equal(reasonFromOutput("FFmpeg is not\ninstalled"), "no-transcriber");
});

test("one process reads a batch: each file its own outcome, in order, as it finishes", async () => {
  const done = [];
  const started = [];
  const files = ["a.mp3", "b.mp3", "c.mp4", "d.mp3"].map((name) => ({ path: `/x/${name}` }));
  const outcomes = await transcriberFor("ok,no-audio,empty,low-confidence").transcribeAll(files, {
    onStart: (index) => started.push(index),
    onDone: (index, outcome) => done.push([index, outcome.verdict ?? outcome.reason]),
  });
  assert.deepEqual(done, [[0, "ok"], [1, "no-audio"], [2, "empty"], [3, "low-confidence"]]);
  assert.deepEqual(outcomes.map((one) => one.verdict ?? one.reason), ["ok", "no-audio", "empty", "low-confidence"]);
  assert.match(outcomes[0].text, /^# a\.mp3 — transcript/);
  assert.deepEqual(started, [0, 1, 2, 3]);
});

test("a hang in a batch: files before it keep their text, it times out, the rest are untried", async () => {
  const outcomes = await transcriberFor("ok,hang,ok", { timeoutSecOf: () => 0.5 }).transcribeAll(["a", "b", "c"].map((name) => ({ path: `/x/${name}.mp3` })));
  assert.deepEqual([outcomes[0].verdict, outcomes[1].reason, outcomes[2]], ["ok", "transcribe-timeout", undefined]);
});

test("several sound tracks: Parakeet reads the mixed file; a failed mix says only the first track was read", async () => {
  const mixedPaths = [];
  const prepareSound = async (path, outPath) => {
    if (path.endsWith("mixed.mp4")) {
      mixedPaths.push(outPath);
      return { path: outPath };
    }
    return path.endsWith("first.mp4") ? { path, firstTrackOf: 3 } : { path };
  };
  const files = ["mixed.mp4", "first.mp4", "one.mp3"].map((name) => ({ path: `/x/${name}` }));
  const outcomes = await transcriberFor("no-audio,ok,ok", { prepareSound }).transcribeAll(files);
  assert.equal(outcomes[0].reason, "no-audio", "the error line names the mixed file, so it is matched");
  assert.match(mixedPaths[0], /mix-1\.wav$/);
  assert.deepEqual([outcomes[1].verdict, outcomes[1].firstTrackOf], ["ok", 3]);
  assert.match(outcomes[1].text, /^# first\.mp4 — transcript/);
  assert.equal("firstTrackOf" in outcomes[2], false);
});

test("no model is no-transcriber for every file of the batch", async () => {
  const outcomes = await transcriberFor("no-model").transcribeAll([{ path: "/x/a.mp3" }, { path: "/x/b.mp3" }]);
  assert.deepEqual(outcomes, [{ reason: "no-transcriber" }, { reason: "no-transcriber" }]);
});

test("positionOf splits the batch's bar into the file and how far it is", () => {
  assert.deepEqual(positionOf(0.9, 1), { index: 0, progress: 0.9 });
  assert.deepEqual(positionOf(0.5, 2), { index: 1, progress: 0 });
  assert.equal(positionOf(0.33, 3).index, 0, "a rounded-down start shows the next file late, never early");
  assert.deepEqual(positionOf(1, 3), { index: 2, progress: 1 });
});

test("a batch's failure is read from that file's own error line", () => {
  const output = "Error transcribing file /x/a b.mp4: does not\n contain any stream\nError transcribing file /x/c.mp3: Invalid data";
  assert.equal(reasonForFile(output, "/x/a b.mp4"), "no-audio");
  assert.equal(reasonForFile(output, "/x/c.mp3"), "unreadable-media");
});

test("the env names the transcriber; else parakeet-mlx runs directly while its python is there, else through the venv's python", async () => {
  assert.deepEqual(defaultParakeet({ AGENT_CREATOR_PARAKEET: "/bin/p" }), { command: "/bin/p", prefixArgs: [] });
  const home = await mkdtemp(join(tmpdir(), "parakeet-home-"));
  const bin = join(home, "dev/transcriber/.venv/bin");
  const viaPython = { command: join(bin, "python"), prefixArgs: ["-m", "parakeet_mlx.cli"] };
  assert.deepEqual(defaultParakeet({}, home), viaPython, "no venv yet");
  await mkdir(bin, { recursive: true });
  await writeFile(join(bin, "parakeet-mlx"), `#!${process.execPath}\nimport sys\n`);
  assert.deepEqual(defaultParakeet({}, home), { command: join(bin, "parakeet-mlx"), prefixArgs: [] });
  await writeFile(join(bin, "parakeet-mlx"), "#!/moved/venv/bin/python3.11\nimport sys\n");
  assert.deepEqual(defaultParakeet({}, home), viaPython, "a moved venv's stale #! line");
  await rm(home, { recursive: true, force: true });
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
