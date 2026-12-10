// The Build's HTTP surface: only the user's Build press starts it (the
// Sketcher can only propose a build card). Thin wrappers over
// src/creator/build/build.mjs.

import { sendJson, streamEvents } from "../http.mjs";
import { errorEvent } from "./runError.mjs";

const STOPPED_MESSAGE = "The build stopped: something went wrong. Resume to try again.";

export function buildRoutes(agents) {
  return {
    // SSE, every event tagged with its `category` (instructions | knowledge | skills):
    //   category { category, state: reading | building | done | stopped }
    //   plan { category, files, toDo, alreadyText } · file { category, path, step, … } · step { category, name }
    //   problems { category, problems } (the Build stops there) · done { born } (true on the first finish only) · error { kind, message, cut? }
    // Pressing Build again while it runs joins it; after Stop it resumes (done files are skipped).
    "POST /api/agents/:id/build": async (_req, res, { params, traceId }) => {
      await agents.get(params.id); // 404 before the stream opens
      // Closing the stream only stops watching; the Build goes on until …/build/stop.
      await streamEvents(res, traceId, async ({ send }) => {
        try {
          await agents.runBuild(params.id, { send, traceId });
        } catch (error) {
          send("error", errorEvent(error, traceId, STOPPED_MESSAGE));
        }
      });
    },

    // → { state: "ready" | "running" | "paused" | "stopped" | "built", category?,
    // categories?, plans?, files?, problems?, startedAt?, endedAt? } (ISO; endedAt
    // only on "built" after a Build ran to the end). Paused survives a restart.
    "GET /api/agents/:id/build": async (_req, res, { params }) => {
      await agents.get(params.id);
      sendJson(res, 200, await agents.buildStatus(params.id));
    },

    // The one Stop: pauses the whole Build, saved on disk. → { stopped }.
    "POST /api/agents/:id/build/stop": async (_req, res, { params }) => {
      await agents.get(params.id);
      sendJson(res, 200, { stopped: agents.stopBuild(params.id) });
    },
  };
}
