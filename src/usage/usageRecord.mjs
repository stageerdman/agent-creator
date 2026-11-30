// One AI call → one usage record. The record is the only shape the book
// stores and the report reads.

import { estimateTokens } from "./estimate.mjs";

// Where a call came from. `other` is anything untagged.
export const SOURCES = ["sketcher", "test-ground", "conversations", "other"];

// `input` is what was sent ({ message, systemPrompt }), `reply` what came
// back ({ text, usage }). Reported usage wins; without it both sides are
// estimated and the record says so.
export function toRecord({ source, agentId = null, input, reply, at = new Date() }) {
  const known = SOURCES.includes(source) ? source : "other";
  const usage = reply.usage ?? estimateUsage(input, reply);
  return {
    at: at.toISOString(),
    source: known,
    agentId: agentId || null,
    inputTokens: usage.inputTokens,
    outputTokens: usage.outputTokens,
    estimated: !reply.usage,
  };
}

function estimateUsage({ message = "", systemPrompt = "" }, { text = "" }) {
  return { inputTokens: estimateTokens(systemPrompt) + estimateTokens(message), outputTokens: estimateTokens(text) };
}
