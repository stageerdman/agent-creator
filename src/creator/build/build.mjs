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
//   done {}: every category built

import { Stopped } from "../errors.mjs";
import { createSingleFlight } from "../singleFlight.mjs";
import { createCutTracker, isAbort } from "../workflows/cut.mjs";
import { gateKind, isBuilt, isWorkflowBuilt, needsReading, problemsOf, workflowFiles } from "../workflows/gate.mjs";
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
    if (type === "plan" && !data.category) now.plan = data;
    else if (type === "plan") now.plans[data.category] = data;
    if (type === "file") (now.files[data.path] = data), cut.follow(data);
    send(type, data);
  };
  return { now, tell, cutOff: cut.cutOff };
}

const tagged = (tell, category) => (type, data) => tell(type, { category, ...data });

// `phases`: { read, finish } (workflows/phases.mjs), shared with the per-workflow runs.
export function createBuild({ store, phases, clock = () => new Date() }) {
  const flights = createSingleFlight();
  const live = new Map();
  const controllers = new Map();

  const save = (id, state, category = null) =>
    store.saveDraft(id, { build: { state, category, updatedAt: clock().toISOString() } });

  async function buildAll(id, { tell, signal, traceId }) {
    await save(id, "running");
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
        return save(id, "stopped", category);
      }
      tell("category", { category, state: "done" });
    }
    await save(id, "done");
    tell("done", {});
  }

  // The Build owns its abort: a watcher leaving never stops it, only stop() does.
  function start(id, traceId) {
    return (onProgress) => {
      const controller = new AbortController();
      const run = tracked((type, data) => onProgress({ type, data }));
      controllers.set(id, controller);
      live.set(id, run.now);
      log.info("start", "build started", { id, traceId });
      return buildAll(id, { tell: run.tell, signal: controller.signal, traceId })
        .catch(async (error) => {
          await save(id, "paused", run.now.category);
          if (!isAbort(error)) throw error;
          const cut = run.cutOff();
          throw new Stopped(error, { cut });
        })
        .finally(() => (controllers.delete(id), live.delete(id)));
    };
  }

  // running (live) | built | paused (stopped, broke off or the app quit
  // mid-Build) | stopped (problems, recomputed from the files) | ready.
  async function status(id) {
    const now = live.get(id);
    if (now) return now;
    const record = await store.loadAgent(id);
    if (isBuilt(id, record)) return { state: "built" };
    const saved = record.build;
    const plan = outlineOf(record);
    if (saved?.state === "running" || saved?.state === "paused") {
      const done = plan.files.filter((file) => file.level).length;
      return { state: "paused", category: saved.category, plan, done, total: plan.files.length };
    }
    if (saved?.state === "stopped") {
      const problems = problemsOf(workflowFiles(record.files ?? [], saved.category));
      if (problems.length) return { state: "stopped", category: saved.category, plan, problems };
    }
    return { state: "ready" };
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
  };
}
