// What a run's stream (a workflow, the Build) may show of a failure: our own
// plain words for bad input, never an exception's text (the log keeps that,
// under the traceId).

import { createLogger } from "../../log/logger.mjs";

const log = createLogger("run-route");

export function errorEvent(error, traceId, stoppedMessage) {
  if (error.kind === "bad-input" || error.kind === "not-found") return { kind: error.kind, message: error.message, traceId };
  if (error.kind === "cancelled" || error.name === "AbortError") return { kind: "cancelled", message: "Stopped.", traceId, ...(error.cut ? { cut: error.cut } : {}) };
  log.error("run", "run failed", { traceId, error });
  return { kind: "internal", message: stoppedMessage, traceId };
}
