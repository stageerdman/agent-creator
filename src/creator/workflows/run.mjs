// One workflow run: plan → read what needs reading → the gate → build.
// Continue is the same call again: done files are skipped, the gate is
// checked anew. A feed equal to the last build's skips the builder.
// Events go to `send(type, data)` (the route streams them); `status` is the
// run as it is now, for a screen that rejoins it.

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

// What the screen can rejoin: idle | running (plan, each file's step) | stopped (problems) | done.
function tracked(statuses, key, send) {
  const now = { state: "running", plan: null, files: {} };
  statuses.set(key, now);
  return (type, data) => {
    if (type === "plan") now.plan = data;
    if (type === "file") now.files[data.path] = data;
    if (type === "problems") statuses.set(key, { state: "stopped", problems: data.problems });
    if (type === "done") statuses.set(key, { state: "done" });
    send(type, data);
  };
}

// `builders`: { knowledge(id, options), instructions(id, options), skills(id, options) }.
// `seenOf(file)`: the original's size:mtime now; passed in for tests.
export function createWorkflowRunner({ store, memory, transcriber, builders, lane = transcribeLane, seenOf = seenOnDisk }) {
  const reader = createReader({ memory, transcriber, lane });
  const flights = createSingleFlight();
  const statuses = new Map();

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

  return {
    // A second call while one runs joins it (its events from now on).
    run(id, name, { send, signal, traceId } = {}) {
      const key = `${id}:${name}`;
      requireWorkflow(name); // an unknown workflow fails before anything starts
      return flights.run(key, (onProgress) => {
        const tell = tracked(statuses, key, (type, data) => onProgress({ type, data }));
        return runOnce(id, name, { send: tell, signal, traceId }).catch((error) => {
          statuses.set(key, { state: "idle" });
          throw error;
        });
      }, { onProgress: ({ type, data }) => send?.(type, data) });
    },

    status: (id, name) => statuses.get(`${id}:${requireWorkflow(name)}`) ?? { state: "idle" },
  };
}
