// The one Build the user starts: read every category's files first (all
// transcription up front), then finish each category in ORDER (write the
// instructions, merge the knowledge, build the skills). One Stop pauses the
// whole Build; its state is saved on the agent, so Resume (the same call
// again) skips done files and done categories, even after a restart.
//
// Events to `send(type, data)`, each tagged with its `category`:
//   category { category, state: reading | building | done | stopped }
//   plan / file / step: the workflow's own events (workflows/phases.mjs)
//   problems { category, problems }: the gate stopped the Build there
//   done { born }: every category built; born on the first finish only

import { Stopped } from "../errors.mjs";
import { bornLook } from "../look.mjs";
import { createSingleFlight } from "../singleFlight.mjs";
import { createCutTracker, isAbort } from "../workflows/cut.mjs";
import { gateKind, isBuilt, isWorkflowBuilt, needsReading, problemsOf, workflowFiles } from "../workflows/gate.mjs";
import { changedOriginals, seenOnDisk } from "../workflows/read.mjs";
import { phaseOf, STEP_PHASE } from "../workflows/run.mjs";
import { levelOf } from "../sourceText/marks.mjs";
import { createLogger } from "../../log/logger.mjs";

const log = createLogger("build");

export const ORDER = ["instructions", "knowledge", "skills"];

// Every file of the whole Build at once (no `category`), so the screen counts
// all of them from the start and after a reopen. Files with text carry `level`.
export function outlineOf(record) {
  const seen = new Map();
  for (const category of ORDER) {
    for (const file of workflowFiles(record.files ?? [], category)) {
      if (seen.has(file.path)) continue;
      seen.set(file.path, {
        path: file.path, name: file.name, kind: gateKind(file.path), category,
        ...(!needsReading(file, null) ? { level: levelOf(file.text) } : {}),
      });
    }
  }
  return { files: [...seen.values()] };
}

// Live state for a screen that rejoins a running Build.
function tracked(send) {
  const now = { state: "running", category: null, categories: {}, plan: null, plans: {}, files: {} };
  const cut = createCutTracker();
  const tell = (type, data) => {
    if (type === "category") (now.category = data.category), (now.categories[data.category] = data.state);
    if (type === "category" && data.state === "building") now.building = true;
    if (type === "plan" && !data.category) now.plan = data;
    else if (type === "plan") now.plans[data.category] = data;
    if (type === "file") (now.files[data.path] = data), cut.follow(data), STEP_PHASE[data.step] && (now.doing = STEP_PHASE[data.step]);
    send(type, data);
  };
  return { now, tell, cutOff: cut.cutOff };
}

// The last Build's times, only when it ran to the end: built some other way
// (per-workflow runs, nothing to build) has none.
const finishedTimes = (saved) =>
  saved?.state === "done" && saved.endedAt ? { startedAt: saved.startedAt, endedAt: saved.endedAt } : {};

const tagged = (tell, category) => (type, data) => tell(type, { category, ...data });

// `phases`: { read, finish } (workflows/phases.mjs), shared with the per-workflow runs.
export function createBuild({ store, phases, clock = () => new Date(), seenOf = seenOnDisk }) {
  const flights = createSingleFlight();
  const live = new Map();
  const controllers = new Map();

  const stamp = () => clock().toISOString();
  // `times`: { startedAt, endedAt? } of this run, kept with every state.
  // `also`: other fields saved in the same write (the look at the first finish).
  const save = (id, state, times, category = null, also = {}) =>
    store.saveDraft(id, { ...also, build: { state, category, ...times, updatedAt: stamp() } });

  async function buildAll(id, { tell, signal, traceId, times }) {
    await save(id, "running", times);
    tell("plan", outlineOf(await store.loadAgent(id)));
    for (const category of ORDER) {
      tell("category", { category, state: "reading" });
      await phases.read(id, category, { send: tagged(tell, category), signal, traceId });
    }
    for (const category of ORDER) {
      // Built before (or nothing in it): Resume doesn't build it again.
      if (isWorkflowBuilt(id, await store.loadAgent(id), category)) {
        tell("category", { category, state: "done" });
        continue;
      }
      tell("category", { category, state: "building" });
      const { problems } = await phases.finish(id, category, { send: tagged(tell, category), signal, traceId });
      if (problems) {
        tell("problems", { category, problems });
        tell("category", { category, state: "stopped" });
        return save(id, "stopped", times, category);
      }
      tell("category", { category, state: "done" });
    }
    await finish(id, times, tell);
  }

  // The first finish gives the agent its icon (look.bornAt); `born` tells the
  // screen to play the birth only then (Reports/agent-icon-spec.md §6.1).
  async function finish(id, times, tell) {
    const endedAt = stamp();
    const { look, born } = bornLook((await store.loadAgent(id)).look, endedAt);
    await save(id, "done", { ...times, endedAt }, null, { look });
    tell("done", { born });
  }

  // The Build owns its abort: a watcher leaving never stops it, only stop() does.
  function start(id, traceId) {
    return (onProgress) => {
      const controller = new AbortController();
      const run = tracked((type, data) => onProgress({ type, data }));
      const times = { startedAt: stamp() };
      run.now.startedAt = times.startedAt;
      controllers.set(id, controller);
      live.set(id, run.now);
      log.info("start", "build started", { id, traceId });
      return buildAll(id, { tell: run.tell, signal: controller.signal, traceId, times })
        .catch(async (error) => {
          await save(id, "paused", times, run.now.category);
          if (!isAbort(error)) throw error;
          const cut = run.cutOff();
          throw new Stopped(error, { cut });
        })
        .finally(() => (controllers.delete(id), live.delete(id)));
    };
  }

  // running (live, with startedAt) | built (with startedAt and endedAt when
  // a Build finished it) | paused (stopped, broke off or the app quit
  // mid-Build) | stopped (problems, recomputed from the files) | ready.
  // Originals changed on disk since their last read (G18) mean not built:
  // the state then carries `changed` (how many); only Build reads them again.
  async function status(id) {
    const now = live.get(id);
    if (now) return now;
    const record = await store.loadAgent(id);
    const changed = await changedOriginals((record.files ?? []).filter((file) => !file.removed), seenOf);
    if (!changed.length && isBuilt(id, record)) return { state: "built", ...finishedTimes(record.build) };
    // P9: which files changed too, so the page can mark their rows.
    const noted = changed.length ? { changed: changed.length, changedPaths: changed } : {};
    const saved = record.build;
    const plan = outlineOf(record);
    if (saved?.state === "running" || saved?.state === "paused") {
      const done = plan.files.filter((file) => file.level && !changed.includes(file.path)).length;
      return { state: "paused", category: saved.category, plan, done, total: plan.files.length, ...noted };
    }
    if (saved?.state === "stopped") {
      const problems = problemsOf(workflowFiles(record.files ?? [], saved.category));
      if (problems.length) return { state: "stopped", category: saved.category, plan, problems, ...noted };
    }
    return { state: "ready", ...noted };
  }

  // P4: the Build's one word for Home, like the workflows' (workflows/run.mjs
  // phaseOf), from memory and the saved record only: asked every 5 s, no disk reads.
  function phase(record) {
    const now = live.get(record.id);
    if (now) return phaseOf(now);
    const saved = record.build;
    if (isBuilt(record.id, record)) return null;
    if (saved?.state === "running" || saved?.state === "paused") return { run: "paused" };
    if (saved?.state !== "stopped") return null;
    const need = problemsOf(workflowFiles(record.files ?? [], saved.category)).length;
    return need ? { run: "gate", need } : null;
  }

  return {
    // A second call while one runs joins it. `send` gets every event from now on.
    run(id, { send, traceId } = {}) {
      return flights.run(id, start(id, traceId), { onProgress: ({ type, data }) => send?.(type, data) });
    },

    // Pauses a running Build. → whether one was running.
    stop(id) {
      const controller = controllers.get(id);
      controller?.abort();
      return Boolean(controller);
    },

    status,
    phase,
  };
}
