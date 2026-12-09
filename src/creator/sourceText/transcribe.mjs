// Audio or video on disk → a Markdown transcript, through the local Parakeet
// CLI. One process reads a whole batch, so the model loads once (G15).
// Parakeet says exit 0 even when a file fails, so a file is judged by
// whether its JSON output exists, never by the exit code. A failed file's
// outcome carries a reason from marks.mjs.

import { execFile, spawn as nodeSpawn } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { homedir, tmpdir } from "node:os";
import { basename, join } from "node:path";
import { CantExtract, Stopped } from "../errors.mjs";
import { createLogger } from "../../log/logger.mjs";
import { resolveBinary } from "../../engine/resolveBinary.mjs";
import { timeoutSecOf as defaultTimeoutSecOf } from "./marks.mjs";
import { runParakeet } from "./parakeetRun.mjs";
import { createSoundPreparer } from "./soundTracks.mjs";
import { judgeTranscript, transcriptMarkdown } from "./transcript.mjs";

const log = createLogger("transcribe");
const MODEL = "parakeet-tdt-0.6b-v3";

// The interpreter a script's `#!` line names, or null.
function shebangOf(path) {
  try {
    const first = readFileSync(path, "utf8").split("\n", 1)[0];
    return first.startsWith("#!") ? first.slice(2).trim().split(/\s+/)[0] : null;
  } catch {
    return null;
  }
}

// The venv's `parakeet-mlx` runs directly while its `#!` python is there (W4);
// once the venv has moved that line is stale, so the venv's python runs the
// module instead. AGENT_CREATOR_PARAKEET names a binary outright.
export function defaultParakeet(env = process.env, home = homedir()) {
  if (env.AGENT_CREATOR_PARAKEET) return { command: env.AGENT_CREATOR_PARAKEET, prefixArgs: [] };
  const bin = join(home, "dev/transcriber/.venv/bin");
  const shim = join(bin, "parakeet-mlx");
  const interpreter = shebangOf(shim);
  if (interpreter && existsSync(interpreter)) return { command: shim, prefixArgs: [] };
  return { command: join(bin, "python"), prefixArgs: ["-m", "parakeet_mlx.cli"] };
}

// What Parakeet printed when it wrote no JSON → the reason. It wraps long
// lines, so whitespace is collapsed before matching.
export function reasonFromOutput(output) {
  const flat = output.replace(/\s+/g, " ");
  // Offline before the first download: the hub can't be reached (W2).
  if (/LocalEntryNotFoundError|couldn't connect|ConnectionError|Max retries exceeded|Failed to resolve/i.test(flat)) return "needs-internet";
  if (/Error loading model|FFmpeg is not installed|No module named/i.test(flat)) return "no-transcriber";
  if (/does not contain any stream/i.test(flat)) return "no-audio";
  return "unreadable-media";
}

// The reason for one file of a batch: Parakeet prints "Error transcribing
// file <path>: …" for it; without that line the whole output decides.
export function reasonForFile(output, path) {
  const flat = output.replace(/\s+/g, " ");
  const marker = "Error transcribing file ";
  const start = flat.indexOf(`${marker}${path.replace(/\s+/g, " ")}`);
  if (start < 0) return reasonFromOutput(output);
  const end = flat.indexOf(marker, start + marker.length);
  return reasonFromOutput(flat.slice(start, end < 0 ? undefined : end));
}

// Whether the speech model is already on disk in the Hugging Face cache; when
// it isn't, the first read downloads it (W2).
export function modelCacheDir(env = process.env, home = homedir()) {
  const hub = env.HF_HUB_CACHE || join(env.HF_HOME || join(home, ".cache/huggingface"), "hub");
  return join(hub, `models--mlx-community--${MODEL}`);
}

// ffprobe's length of the file in seconds, or null when it can't tell.
export function probeDurationSec(path, { ffprobe = resolveBinary("ffprobe") } = {}) {
  const args = ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", path];
  return new Promise((resolve) => {
    execFile(ffprobe, args, { timeout: 30_000 }, (error, stdout) => {
      const seconds = Number.parseFloat(stdout);
      resolve(!error && seconds > 0 ? seconds : null);
    });
  });
}

const readJson = (path) => readFile(path, "utf8").then(JSON.parse, () => null);

// A transcript's JSON → { text, verdict, durationSec, firstTrackOf? }, or
// { reason } when it has no words.
function outcomeOf(file, json) {
  try {
    const verdict = judgeTranscript(file.name, json, file.durationSec);
    const text = transcriptMarkdown(json, { name: file.name, durationSec: file.durationSec, model: MODEL });
    return { text, verdict, durationSec: file.durationSec, ...(file.firstTrackOf && { firstTrackOf: file.firstTrackOf }) };
  } catch (error) {
    if (!(error instanceof CantExtract)) throw error;
    return { reason: error.reason };
  }
}

export function createTranscriber({
  parakeet = defaultParakeet(),
  probeDuration = probeDurationSec,
  timeoutSecOf = defaultTimeoutSecOf,
  spawn = nodeSpawn,
  env = process.env,
  exists = existsSync,
  prepareSound = createSoundPreparer(),
} = {}) {
  const withDurations = (items) =>
    Promise.all(items.map(async (item) => ({ ...item, name: item.name ?? basename(item.path), durationSec: item.durationSec ?? (await probeDuration(item.path)) })));

  // Each file as Parakeet should read it: several sound tracks mixed into
  // one file in `outputDir` (G20). Parakeet's errors then name that path.
  const prepared = (files, outputDir, traceId) =>
    Promise.all(files.map(async (file, index) => ({ ...file, ...(await prepareSound(file.path, join(outputDir, `mix-${index + 1}.wav`), { traceId })) })));

  // Hands out each file's outcome once, in order: as soon as its JSON is on
  // disk while the batch runs, the rest when the process has ended.
  function createJudge(files, outputDir, { traceId, onDone }) {
    const outcomes = new Array(files.length);
    let next = 0;
    const settle = (index, outcome) => {
      outcomes[index] = outcome;
      next = index + 1;
      if (outcome.reason) log.warn("transcribeAll", "no transcript", { name: files[index].name, reason: outcome.reason, traceId });
      onDone(index, outcome);
    };
    const jsonOf = (index) => readJson(join(outputDir, `${index + 1}.json`));
    return {
      outcomes,
      // Every file before `index` whose JSON is there.
      async upTo(index) {
        while (next < index) {
          const json = await jsonOf(next);
          if (!json) return;
          settle(next, outcomeOf(files[next], json));
        }
      },
      // After the process: the first file with no JSON on a timeout is the one
      // that hung, and the files after it were never tried.
      async rest(run) {
        while (next < files.length) {
          if (run.missing) settle(next, { reason: "no-transcriber" });
          else {
            const json = await jsonOf(next);
            if (json) settle(next, outcomeOf(files[next], json));
            else if (run.timedOut) return settle(next, { reason: "transcribe-timeout" });
            else settle(next, { reason: reasonForFile(run.output, files[next].path) });
          }
        }
      },
    };
  }

  // `items`: [{ path, name?, durationSec? }]. → one outcome per item, in
  // order: { text, verdict: "ok" | "little-speech" | "low-confidence",
  // durationSec } or { reason }; undefined for a file never tried because
  // one before it hung. `onStart(i)`, `onProgress(i, 0..1)` and
  // `onDone(i, outcome)` follow the batch; throws Stopped when `signal` aborts.
  async function transcribeAll(items, { signal, traceId, onStart = () => {}, onProgress = () => {}, onDone = () => {} } = {}) {
    const outputDir = await mkdtemp(join(tmpdir(), "agent-creator-transcript-"));
    try {
      const files = await prepared(await withDurations(items), outputDir, traceId);
      const judge = createJudge(files, outputDir, { traceId, onDone });
      const args = [...parakeet.prefixArgs, ...files.map((file) => file.path), "--output-format", "json", "--output-dir", outputDir,
        "--output-template", "{index}", "--local-attention"];
      let judging = Promise.resolve();
      let current = 0;
      const onMove = (index, progress) => {
        if (index !== current) {
          judging = judging.then(() => judge.upTo(index));
          // Writes may merge in the pipe, so the bar can skip a short file.
          while (current < index) onStart(++current);
        }
        onProgress(index, progress);
      };
      onStart(0);
      const run = await runParakeet({ command: parakeet.command, args, count: files.length, timeoutSecOf: (index) => timeoutSecOf(files[index].durationSec),
        onMove, signal, spawn, env });
      await judging;
      if (signal?.aborted) throw new Stopped();
      await judge.rest(run);
      return judge.outcomes;
    } finally {
      await rm(outputDir, { recursive: true, force: true });
    }
  }

  return {
    transcribeAll,
    // One file. → { text, verdict, durationSec }; throws CantExtract with the reason.
    async transcribe(path, { name = basename(path), durationSec, signal, traceId, onProgress } = {}) {
      const [outcome] = await transcribeAll([{ path, name, durationSec }], { signal, traceId, onProgress: (_index, fraction) => onProgress?.(fraction) });
      if (outcome.reason) throw new CantExtract(name, outcome.reason);
      return outcome;
    },
    probeDuration,
    // false → the next read first downloads the speech model.
    modelReady: () => exists(modelCacheDir(env)),
  };
}
