// One workflow run: plan → read what needs reading → the gate → build.
// Continue is the same call again: done files are skipped, the gate is
// checked anew. A feed equal to the last build's skips the builder.
// Events go to `send(type, data)` (the route streams them); `status` is the
// run as it is now, for a screen that rejoins it.

import { Stopped } from "../errors.mjs";
import { createSingleFlight } from "../singleFlight.mjs";
import { isMedia } from "../intake/kinds.mjs";
import { levelOf } from "../sourceText/marks.mjs";
import { transcribeLane } from "../sourceText/lane.mjs";
import { createLogger } from "../../log/logger.mjs";
import { feedFingerprint, gateKind, isClear, needsReading, problemsOf, requireWorkflow, workflowFiles } from "./gate.mjs";
import { createReader, seenOnDisk } from "./read.mjs";

const log = createLogger("workflow");

async function planOf(files, { seenOf, probeDuration }) {
  const seens = new Map();
  for (const file of files) seens.set(file.path, await seenOf(file));
  const toRead = files.filter((file) => needsReading(file, seens.get(file.path)));
  const durations = new Map();
  for (const file of toRead.filter((file) => isMedia(file.path) && file.source)) durations.set(file.path, await probeDuration(file.source));
  const reading = new Set(toRead.map((file) => file.path));
  const shown = files.map((file) => ({
    path: file.path, name: file.name, kind: gateKind(file.path),
    ...(durations.get(file.path) ? { durationSec: durations.get(file.path) } : {}),
    ...(!reading.has(file.path) ? { level: levelOf(file.text) } : {}),
  }));
  return { toRead, seens, durations, event: { files: shown, toDo: toRead.length, alreadyText: files.length - toRead.length } };
}

// What the screen can rejoin: running (plan, each file's step) | stopped
// (plan, problems) | done. Paused and idle come from the files (statusOnDisk).
// `cutOff()`: the file being transcribed and how long it ran, for "starts over" (F8 note 13).
function tracked(statuses, key, send, clock = Date.now) {
  const now = { state: "running", plan: null, files: {} };
  let active = null;
  statuses.set(key, now);
  const follow = (data) => {
    if (data.step === "transcribing" && active?.path !== data.path) active = { path: data.path, name: data.name, startedAt: clock() };
    if (data.step !== "transcribing" && active?.path === data.path) active = null;
  };
  const tell = (type, data) => {
    if (type === "plan") now.plan = data;
    if (type === "file") (now.files[data.path] = data), follow(data);
    if (type === "problems") statuses.set(key, { ...now, state: "stopped", problems: data.problems });
    if (type === "done") statuses.set(key, { state: "done" });
    send(type, data);
  };
  const cutOff = () => active && { path: active.path, name: active.name, elapsedSec: Math.round((clock() - active.startedAt) / 1000) };
  return { tell, cutOff };
}

const PAUSED_MESSAGE = "The run stopped: something went wrong. Continue to try again.";
const isAbort = (error) => error?.name === "AbortError" || error?.kind === "cancelled";

// No run in memory (or it broke off, or the app restarted): paused while a
// file has no text, has a problem, or changed since the last finished build.
function statusOnDisk(id, record, name) {
  const files = workflowFiles(record.files ?? [], name);
  const waiting = files.some((file) => needsReading(file, null));
  const built = record.workflows?.[name] === feedFingerprint(id, name, files);
  if (!files.length || (!waiting && isClear(files) && built)) return { state: "idle" };
  // The plan lets a reopened screen draw each file's state at once (note 17).
  const shown = files.map((file) => ({
    path: file.path, name: file.name, kind: gateKind(file.path),
    ...(!needsReading(file, null) ? { level: levelOf(file.text) } : {}),
  }));
  return { state: "paused", done: files.filter((file) => !needsReading(file, null)).length, total: files.length, plan: { files: shown } };
}

// `builders`: { knowledge(id, options), instructions(id, options), skills(id, options) }.
// `seenOf(file)`: the original's size:mtime now; passed in for tests.
export function createWorkflowRunner({ store, memory, transcriber, builders, lane = transcribeLane, seenOf = seenOnDisk }) {
  const reader = createReader({ memory, transcriber, lane });
  const flights = createSingleFlight();
  const statuses = new Map();
  const controllers = new Map();

  async function startsOf(id, files) {
    const starts = new Map();
    for (const file of files.filter((file) => levelOf(file.text) === "doubtful")) starts.set(file.path, await memory.readCopy(id, file.path));
    return starts;
  }

  async function build(id, name, files, { send, signal, traceId }) {
    const record = await store.loadAgent(id);
    const fingerprint = feedFingerprint(id, name, files);
    if (record.workflows?.[name] === fingerprint) return { unchanged: true };
    send("step", { name: name === "knowledge" ? "embedding" : name });
    const result = await builders[name](id, { signal, traceId });
    await store.saveDraft(id, { workflows: { ...(await store.loadAgent(id)).workflows, [name]: fingerprint } });
    return result;
  }

  async function runOnce(id, name, { send, signal, traceId }) {
    const record = await store.loadAgent(id);
    const label = record.draft?.name || id;
    const plan = await planOf(workflowFiles(record.files ?? [], name), { seenOf, probeDuration: transcriber.probeDuration });
    send("plan", plan.event);
    await reader.readAll(id, label, plan.toRead, { ...plan, send, signal, traceId });
    const files = workflowFiles((await store.loadAgent(id)).files ?? [], name);
    if (!isClear(files)) {
      const problems = problemsOf(files, await startsOf(id, files));
      log.info("run", "stopped at the gate", { id, name, problems: problems.length, traceId });
      return send("problems", { problems });
    }
    send("done", await build(id, name, files, { send, signal, traceId }));
  }

  // The run owns its abort: a watcher leaving (closing its stream) never stops
  // it, only stop() does. A broken-off run is paused; its error stays until the next run.
  function start(id, name, key, traceId) {
    return (onProgress) => {
      const controller = new AbortController();
      controllers.set(key, controller);
      const { tell, cutOff } = tracked(statuses, key, (type, data) => onProgress({ type, data }));
      return runOnce(id, name, { send: tell, signal: controller.signal, traceId })
        .catch((error) => {
          if (!isAbort(error)) {
            statuses.set(key, { state: "paused", error: PAUSED_MESSAGE });
            throw error;
          }
          const cut = cutOff();
          statuses.set(key, { state: "paused", ...(cut ? { cut } : {}) });
          throw new Stopped(error, { cut });
        })
        .finally(() => controllers.delete(key));
    };
  }

  async function status(id, name) {
    const now = statuses.get(`${id}:${requireWorkflow(name)}`);
    if (now?.state === "running" || now?.state === "stopped") return now;
    const disk = statusOnDisk(id, await store.loadAgent(id), name);
    if (disk.state === "idle") return now?.state === "done" ? now : disk;
    return { ...disk, ...(now?.error ? { error: now.error } : {}), ...(now?.cut ? { cut: now.cut } : {}) };
  }

  return {
    // A second call while one runs joins it (its events from now on).
    // `signal` only ends this caller's watching.
    run(id, name, { send, traceId } = {}) {
      const key = `${id}:${name}`;
      requireWorkflow(name); // an unknown workflow fails before anything starts
      return flights.run(key, start(id, name, key, traceId), { onProgress: ({ type, data }) => send?.(type, data) });
    },

    // Stops a running run (it becomes paused). → whether one was running.
    stop(id, name) {
      const controller = controllers.get(`${id}:${requireWorkflow(name)}`);
      controller?.abort();
      return Boolean(controller);
    },

    status,
  };
}
