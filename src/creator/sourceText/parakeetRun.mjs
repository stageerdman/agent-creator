// One Parakeet process for several files, so the model loads once (G15).
// Its bar runs across the whole batch (file i at c of its chunks is
// (i + c) / n), so the bar's percent says which file it is on and how far.
// Each file gets its own timeout, restarted as the bar moves to the next.

import { keepEnds, progressFrom } from "./progress.mjs";

// Parakeet's progress bar (rich) draws only on a terminal; these make it draw
// into the pipe too, wide enough that the percent isn't cut.
const childEnv = (env) => ({
  ...env,
  PATH: `/opt/homebrew/bin:${env.PATH ?? "/usr/bin:/bin"}`,
  TTY_COMPATIBLE: "1",
  TTY_INTERACTIVE: "1",
  COLUMNS: "120",
});

// The bar's fraction of the batch → { index, progress } of the file it is on.
// The bar's percent is rounded, so a new file may show a moment late, never early
// enough to matter: a file is only judged once its JSON is on disk.
export function positionOf(fraction, count) {
  const index = Math.min(count - 1, Math.floor(fraction * count + 1e-9));
  return { index, progress: Math.min(1, Math.max(0, fraction * count - index)) };
}

// Calls onMove(index, progress) as the bar moves forward, never back.
function positionReporter(count, onMove) {
  let last = { index: 0, progress: -1 };
  return (chunk) => {
    const fraction = progressFrom(chunk);
    if (fraction === null) return;
    const now = positionOf(fraction, count);
    if (now.index < last.index || (now.index === last.index && now.progress <= last.progress)) return;
    last = now;
    onMove(now.index, now.progress);
  };
}

// → { output, timedOut, missing } once the process ends. Never rejects.
// `timeoutSecOf(index)`: the limit for that file; `onMove(index, progress)`.
export function runParakeet({ command, args, count, timeoutSecOf, onMove, signal, spawn, env }) {
  return new Promise((resolve) => {
    const child = spawn(command, args, { stdio: ["ignore", "pipe", "pipe"], env: childEnv(env) });
    let output = "";
    let timedOut = false;
    let timer;
    let current = 0;
    const arm = (index) => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        timedOut = true;
        child.kill("SIGKILL");
      }, timeoutSecOf(index) * 1000);
    };
    const report = positionReporter(count, (index, progress) => {
      if (index !== current) arm((current = index));
      onMove(index, progress);
    });
    const collect = (chunk) => {
      output = keepEnds(output + chunk);
      report(String(chunk));
    };
    child.stdout.on("data", collect);
    child.stderr.on("data", collect);
    arm(0);
    const onAbort = () => child.kill("SIGKILL");
    signal?.addEventListener("abort", onAbort, { once: true });
    const finish = (answer) => {
      clearTimeout(timer);
      signal?.removeEventListener("abort", onAbort);
      resolve({ output, timedOut, ...answer });
    };
    child.on("error", (error) => finish({ missing: true, output: error.message }));
    child.on("close", () => finish({}));
  });
}
