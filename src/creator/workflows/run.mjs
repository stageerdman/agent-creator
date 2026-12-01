// One workflow run: plan → read what needs reading → the gate → build
// (phases.mjs). Continue is the same call again: done files are skipped, the
// gate is checked anew. A feed equal to the last build's skips the builder.
// Events go to `send(type, data)` (the route streams them); `status` is the
// run as it is now, for a screen that rejoins it.

import { Stopped } from "../errors.mjs";
import { createSingleFlight } from "../singleFlight.mjs";
import { levelOf } from "../sourceText/marks.mjs";
import { createCutTracker, isAbort } from "./cut.mjs";
import { gateKind, isWorkflowBuilt, needsReading, requireWorkflow, workflowFiles } from "./gate.mjs";
import { createPhases } from "./phases.mjs";

// What the screen can rejoin: running (plan, each file's step) | stopped
// (plan, problems) | done. Paused and idle come from the files (statusOnDisk).
function tracked(statuses, key, send) {
  const now = { state: "running", plan: null, files: {} };
  const cut = createCutTracker();
  statuses.set(key, now);
  const tell = (type, data) => {
    if (type === "plan") now.plan = data;
    if (type === "file") (now.files[data.path] = data), cut.follow(data);
    if (type === "problems") statuses.set(key, { ...now, state: "stopped", problems: data.problems });
    if (type === "done") statuses.set(key, { state: "done" });
    send(type, data);
  };
  return { tell, cutOff: cut.cutOff };
}

const PAUSED_MESSAGE = "The run stopped: something went wrong. Continue to try again.";

// No run in memory (or it broke off, or the app restarted): paused while a
// file has no text, has a problem, or changed since the last finished build.
export function statusOnDisk(id, record, name) {
  if (isWorkflowBuilt(id, record, name)) return { state: "idle" };
  const files = workflowFiles(record.files ?? [], name);
  // The plan lets a reopened screen draw each file's state at once (note 17).
  const shown = files.map((file) => ({
    path: file.path, name: file.name, kind: gateKind(file.path),
    ...(!needsReading(file, null) ? { level: levelOf(file.text) } : {}),
  }));
  return { state: "paused", done: files.filter((file) => !needsReading(file, null)).length, total: files.length, plan: { files: shown } };
}

// `phases` (phases.mjs) may be shared with the Build; else made from the rest:
// { memory, transcriber, builders, lane, seenOf }.
export function createWorkflowRunner({ store, phases, ...deps }) {
  const { read, finish } = phases ?? createPhases({ store, ...deps });
  const flights = createSingleFlight();
  const statuses = new Map();
  const controllers = new Map();

  async function runOnce(id, name, options) {
    await read(id, name, options);
    const { problems, result } = await finish(id, name, options);
    if (problems) return options.send("problems", { problems });
    options.send("done", result);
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
