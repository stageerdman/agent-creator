// The three workflows' HTTP surface (THREE-TO-THRIVE phase 4): run one as
// a stream, rejoin it, and settle the Problems that stopped it. Thin wrappers
// over src/creator/workflows/run.mjs and agents.decideSources.

import { readJson, sendJson, streamEvents } from "../http.mjs";
import { createLogger } from "../../log/logger.mjs";

const log = createLogger("workflow-route");
const STOPPED_MESSAGE = "The workflow stopped: something went wrong.";

// What the screen may show of a failure: our own plain words for bad input,
// never an exception's text (the log keeps that, under the traceId).
function errorEvent(error, traceId) {
  if (error.kind === "bad-input" || error.kind === "not-found") return { kind: error.kind, message: error.message, traceId };
  if (error.kind === "cancelled" || error.name === "AbortError") return { kind: "cancelled", message: "Stopped.", traceId };
  log.error("run", "workflow failed", { traceId, error });
  return { kind: "internal", message: STOPPED_MESSAGE, traceId };
}

export function workflowRoutes(agents) {
  return {
    // SSE: plan → file* (reading) → problems { problems } | step? → done.
    // Calling it again while it runs joins the run; after Problems are settled it continues.
    "POST /api/agents/:id/workflows/:name": async (_req, res, { params, traceId }) => {
      await agents.get(params.id); // 404 before the stream opens
      agents.workflowStatus(params.id, params.name); // unknown workflow → 400 before the stream opens
      await streamEvents(res, traceId, async ({ send, signal }) => {
        try {
          await agents.runWorkflow(params.id, params.name, { send, signal, traceId });
        } catch (error) {
          send("error", errorEvent(error, traceId));
        }
      });
    },

    // → { state: "idle" | "running" | "stopped" | "done", plan?, files?, problems? }.
    "GET /api/agents/:id/workflows/:name": async (_req, res, { params }) => {
      await agents.get(params.id);
      sendJson(res, 200, agents.workflowStatus(params.id, params.name));
    },

    // { path | paths, fix: "keep" | "leave-out" | "undo" | "read-with-claude" }
    // → { changed: [paths], problem?, error? }: Claude's read may leave the
    // file as it was, with its reason (`problem`) or a plain line (`error`).
    "POST /api/agents/:id/sources/decide": async (req, res, { params, traceId }) =>
      sendJson(res, 200, await agents.decideSources(params.id, await readJson(req), "user", { traceId })),
  };
}
