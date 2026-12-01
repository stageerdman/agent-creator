// The real Parakeet on this Mac (`npm run test:live`). Samples are made on
// the spot (macOS `say` for speech, ffmpeg for silence) so no personal
// recording is ever kept. Skipped where the transcriber isn't installed.

import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { existsSync, mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createTranscriber, defaultParakeet } from "./transcribe.mjs";

const parakeet = defaultParakeet();
const skip = !existsSync(parakeet.command) || !existsSync("/opt/homebrew/bin/ffmpeg") ? "transcriber not installed" : false;
const dir = mkdtempSync(join(tmpdir(), "parakeet-live-"));
const reasonOf = (promise) => promise.then(() => "none", (error) => error.reason);

test("clear speech is ok with a header and stamps", { skip, timeout: 120_000 }, async () => {
  const file = join(dir, "speech.aiff");
  execFileSync("say", ["-o", file, "Bread needs flour, water, salt and time. Today we shape the dough and let it rest."]);
  const started = Date.now();
  const progress = [];
  const { text, verdict, durationSec } = await createTranscriber().transcribe(file, { onProgress: (fraction) => progress.push(fraction) });
  console.log(`live: ${durationSec?.toFixed(1)} s of speech in ${((Date.now() - started) / 1000).toFixed(1)} s, progress ${progress}`);
  assert.equal(verdict, "ok");
  assert.ok(progress.length > 0, "Parakeet's bar reached onProgress");
  assert.match(text, /^# speech\.aiff — transcript/);
  assert.match(text, /\[00:00\] .*dough/i);
});

test("silence is empty", { skip, timeout: 120_000 }, async () => {
  const file = join(dir, "silence.mp3");
  execFileSync("/opt/homebrew/bin/ffmpeg", ["-v", "error", "-f", "lavfi", "-i", "anullsrc=r=16000:cl=mono", "-t", "10", file]);
  assert.equal(await reasonOf(createTranscriber().transcribe(file)), "empty");
});
