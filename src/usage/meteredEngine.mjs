// The engine with a meter on it: same calls, same replies, plus one usage
// record per successful call. Callers tag a call with the option
// `meter: { source, agentId }`; untagged calls count as `other`.
// Counting is a side job — a failing write is logged, never the user's error.

import { toRecord } from "./usageRecord.mjs";
import { createLogger } from "../log/logger.mjs";

const log = createLogger("usage");

export function meterEngine(engine, book, { now = () => new Date() } = {}) {
  const metered = (call) => async (input, { meter = {}, ...options } = {}) => {
    const reply = await engine[call](input, options);
    await keep({ ...meter, input, reply }, { call, traceId: options.traceId });
    return reply;
  };

  async function keep(call, context) {
    try {
      await book.add(toRecord({ ...call, at: now() }));
    } catch (error) {
      log.error("keep", "usage not recorded", { ...context, source: call.source, agentId: call.agentId, error });
    }
  }

  return { ...engine, askAgent: metered("askAgent"), runClaude: metered("runClaude") };
}
