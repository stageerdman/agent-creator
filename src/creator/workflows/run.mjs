// One workflow run: plan → read what needs reading → the gate → build
// (phases.mjs). Continue is the same call again: done files are skipped, the
// gate is checked anew. A feed equal to the last build's skips the builder.
// Events go to `send(type, data)` (the route streams them); `status` is the
// run as it is now, for a screen that rejoins it.

import { Stopped } from "../errors.mjs";
import { createSingleFlight } from "../singleFlight.mjs";
import { levelOf } from "../sourceText/marks.mjs";
import { createCutTracker, isAbort } from "./cut.mjs";
import { gateKind, isWorkflowBuilt, needsReading, requireWorkflow, workflowFiles, WORKFLOWS } from "./gate.mjs";
import { createPhases } from "./phases.mjs";
import { changedOriginals, seenOnDisk } from "./read.mjs";

// What the screen can rejoin: running (plan, each file's step) | stopped
// (plan, problems) | done. Paused and idle come from the files (statusOnDisk).
function tracked(statuses, key, send) {
  const now = { state: "running", plan: null, files: {} };
  const cut = createCutTracker();
  statuses.set(key, now);
  const tell = (type, data) => {
    if (type === "plan") now.plan = data;
    if (type === "file") (now.files[data.path] = data), cut.follow(data), STEP_PHASE[data.step] && (now.doing = STEP_PHASE[data.step]);
    if (type === "step") now.building = true;
    if (type === "problems") statuses.set(key, { ...now, state: "stopped", problems: data.problems });
    if (type === "done") statuses.set(key, { state: "done" });
    send(type, data);
  };
  return { tell, cutOff: cut.cutOff };
}

export const STEP_PHASE = { transcribing: "transcribing", reading: "reading", "reading-with-claude": "reading", waiting: "waiting" };

// The one word Home shows when several runs have one: a running one first.
const PHASE_RANK = ["transcribing", "reading", "waiting", "building", "gate", "paused"];
export const firstPhase = (phases) =>
  phases.filter(Boolean).sort((a, b) => PHASE_RANK.indexOf(a.run) - PHASE_RANK.indexOf(b.run))[0] ?? null;

// F1.3 (contract note 12): the one word Home shows for a run, from what is in
// memory and the saved record only (it is asked every 5 s, so no disk reads).
// → { run: "transcribing" | "reading" | "waiting" | "building" | "gate" | "paused", need? } | null.
// A run that started but hasn't named a file yet says reading. From the saved
// files alone, paused means some but not all of them have text (after a quit).
export function phaseOf(now, onDisk = null) {
  if (now?.state === "running") return { run: now.building ? "building" : now.doing ?? "reading" };
  if (now?.state === "stopped") return { run: "gate", need: now.problems?.length ?? 0 };
  if (onDisk?.state !== "paused") return null;   // built: nothing to say, as status() does
  if (now?.state === "paused") return { run: "paused" };
  return onDisk.done > 0 && onDisk.done < onDisk.total ? { run: "paused" } : null;
}

const PAUSED_MESSAGE = "The run stopped: something went wrong. Continue to try again.";

// No run in memory (or it broke off, or the app restarted): paused while a
// file has no text, has a problem, or changed since the last finished build;
// done once built from its files (by its own run or the whole Build, P8);
// idle when it has no files to build from.
// `changed`: paths whose original changed on disk since its read (G18).
export function statusOnDisk(id, record, name, changed = []) {
  const files = workflowFiles(record.files ?? [], name);
  if (!changed.length && isWorkflowBuilt(id, record, name)) return { state: files.length ? "done" : "idle" };
  const isRead = (file) => !needsReading(file, null) && !changed.includes(file.path);
  // The plan lets a reopened screen draw each file's state at once (note 17).
  const shown = files.map((file) => ({
    path: file.path, name: file.name, kind: gateKind(file.path),
    ...(isRead(file) ? { level: levelOf(file.text) } : {}),
  }));
  const noted = changed.length ? { changed: changed.length } : {};
  return { state: "paused", done: files.filter(isRead).length, total: files.length, plan: { files: shown }, ...noted };
}

// `phases` (phases.mjs) may be shared with the Build; else made from the rest:
// { memory, transcriber, builders, lane, seenOf }.
export function createWorkflowRunner({ store, phases, ...deps }) {
  const { read, finish } = phases ?? createPhases({ store, ...deps });
  const seenOf = deps.seenOf ?? seenOnDisk;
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
    const record = await store.loadAgent(id);
    const changed = await changedOriginals(workflowFiles(record.files ?? [], name), seenOf);
    const disk = statusOnDisk(id, record, name, changed);
    if (disk.state !== "paused") return now?.state === "done" ? now : disk;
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

    // F1.3: the agent's one run word across its workflows (a running one first).
    phase(record) {
      return firstPhase(WORKFLOWS.map((name) => phaseOf(statuses.get(`${record.id}:${name}`), statusOnDisk(record.id, record, name))));
    },
  };
}
