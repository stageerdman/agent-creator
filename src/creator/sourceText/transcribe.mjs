// Audio or video on disk → a Markdown transcript, through the local Parakeet
// CLI. Parakeet says exit 0 even when a file fails, so a file is judged by
// whether its JSON output exists, never by the exit code. Failures throw
// CantExtract with a reason from marks.mjs.

import { execFile, spawn as nodeSpawn } from "node:child_process";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { homedir, tmpdir } from "node:os";
import { basename, join } from "node:path";
import { CantExtract, Stopped } from "../errors.mjs";
import { createLogger } from "../../log/logger.mjs";
import { resolveBinary } from "../../engine/resolveBinary.mjs";
import { timeoutSecOf as defaultTimeoutSecOf } from "./marks.mjs";
import { keepEnds, progressFrom } from "./progress.mjs";
import { judgeTranscript, transcriptMarkdown } from "./transcript.mjs";

const log = createLogger("transcribe");
const MODEL = "parakeet-tdt-0.6b-v3";
const OUTPUT_NAME = "transcript";

// The venv's `parakeet-mlx` shim breaks when the venv moves, so the module
// runs through the venv's python. AGENT_CREATOR_PARAKEET names a binary instead.
export function defaultParakeet(env = process.env, home = homedir()) {
  if (env.AGENT_CREATOR_PARAKEET) return { command: env.AGENT_CREATOR_PARAKEET, prefixArgs: [] };
  return { command: join(home, "dev/transcriber/.venv/bin/python"), prefixArgs: ["-m", "parakeet_mlx.cli"] };
}

// What Parakeet printed when it wrote no JSON → the reason. It wraps long
// lines, so whitespace is collapsed before matching.
export function reasonFromOutput(output) {
  const flat = output.replace(/\s+/g, " ");
  if (/Error loading model|FFmpeg is not installed|No module named/i.test(flat)) return "no-transcriber";
  if (/does not contain any stream/i.test(flat)) return "no-audio";
  return "unreadable-media";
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

// Parakeet's progress bar (rich) draws only on a terminal; these make it draw
// into the pipe too, wide enough that the percent isn't cut.
const childEnv = (env) => ({
  ...env,
  PATH: `/opt/homebrew/bin:${env.PATH ?? "/usr/bin:/bin"}`,
  TTY_COMPATIBLE: "1",
  TTY_INTERACTIVE: "1",
  COLUMNS: "120",
});

// Calls onProgress(0..1) each time the bar's percent rises.
function progressReporter(onProgress) {
  let last = -1;
  return (chunk) => {
    const fraction = progressFrom(chunk);
    if (fraction === null || fraction <= last) return;
    last = fraction;
    onProgress(fraction);
  };
}

// → { code, output, timedOut, missing }. Never rejects: every way it ends is an answer.
function runParakeet({ command, args, timeoutSec, signal, spawn, env, onProgress }) {
  return new Promise((resolve) => {
    const child = spawn(command, args, { stdio: ["ignore", "pipe", "pipe"], env: childEnv(env) });
    let output = "";
    let timedOut = false;
    const report = onProgress ? progressReporter(onProgress) : () => {};
    const collect = (chunk) => {
      output = keepEnds(output + chunk);
      report(String(chunk));
    };
    child.stdout.on("data", collect);
    child.stderr.on("data", collect);
    const timer = setTimeout(() => {
      timedOut = true;
      child.kill("SIGKILL");
    }, timeoutSec * 1000);
    const onAbort = () => child.kill("SIGKILL");
    signal?.addEventListener("abort", onAbort, { once: true });
    const finish = (answer) => {
      clearTimeout(timer);
      signal?.removeEventListener("abort", onAbort);
      resolve({ output, timedOut, ...answer });
    };
    child.on("error", (error) => finish({ missing: true, output: error.message }));
    child.on("close", (code) => finish({ code }));
  });
}

const readJson = (path) => readFile(path, "utf8").then(JSON.parse, () => null);

export function createTranscriber({
  parakeet = defaultParakeet(),
  probeDuration = probeDurationSec,
  timeoutSecOf = defaultTimeoutSecOf,
  spawn = nodeSpawn,
  env = process.env,
} = {}) {
  async function judgeRun(name, run, outputDir, durationSec) {
    if (run.missing) throw new CantExtract(name, "no-transcriber");
    if (run.timedOut) throw new CantExtract(name, "transcribe-timeout");
    const json = await readJson(join(outputDir, `${OUTPUT_NAME}.json`));
    if (!json) throw new CantExtract(name, reasonFromOutput(run.output));
    const verdict = judgeTranscript(name, json, durationSec);
    return { text: transcriptMarkdown(json, { name, durationSec, model: MODEL }), verdict, durationSec };
  }

  return {
    // → { text, verdict: "ok" | "little-speech" | "low-confidence", durationSec }.
    // `onProgress(0..1)`: called as Parakeet gets through the file.
    async transcribe(path, { name = basename(path), durationSec, signal, traceId, onProgress } = {}) {
      const seconds = durationSec ?? (await probeDuration(path));
      const outputDir = await mkdtemp(join(tmpdir(), "agent-creator-transcript-"));
      const args = [...parakeet.prefixArgs, path, "--output-format", "json", "--output-dir", outputDir,
        "--output-template", OUTPUT_NAME, "--local-attention"];
      try {
        const run = await runParakeet({ command: parakeet.command, args, timeoutSec: timeoutSecOf(seconds), signal, spawn, env, onProgress });
        if (signal?.aborted) throw new Stopped();
        return await judgeRun(name, run, outputDir, seconds);
      } catch (error) {
        log.warn("transcribe", "no transcript", { name, reason: error.reason, traceId });
        throw error;
      } finally {
        await rm(outputDir, { recursive: true, force: true });
      }
    },
    probeDuration,
  };
}
