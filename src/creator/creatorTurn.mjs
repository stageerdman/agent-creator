// One creator turn: prompt from the current draft → streaming engine call →
// chat text without the draft block, plus the patch the creator proposed.
// Applying the patch is the caller's job, so it lands on the freshest draft.

import { buildCreatorPrompt, buildTurnMessage } from "./creatorPrompt.mjs";
import { saysReady } from "./creatorReply.mjs";
import { askWithBlock } from "./askWithBlock.mjs";
import { toolStep } from "./sketcher/toolStep.mjs";
import { TOOL_KEYS } from "./sketcher/sketcherTools.mjs";
import { createLogger } from "../log/logger.mjs";

const log = createLogger("creatorTurn");

// Resolves to { say, patch | null, ready, sessionId }. `ready` is the
// creator's structured flag (patch.ready), never read from the words.
// `systemPrompt` is the Sketcher's prompt (sketcher/sketcherSettings.mjs).
// The conversation always goes on: the saved CLI session is resumed; when
// there is none, or the CLI fails it before saying a word (a session it no
// longer has), a fresh session gets the saved `chat` replayed in full.
export async function creatorTurn(
  { message, draft, handEdited, handLines, files, capabilities, notes, sessionId, chat = [], systemPrompt = buildCreatorPrompt() },
  { engine, onSay = () => {}, signal, traceId, readCopy, askFolder, agentId },
) {
  const turn = { message, draft, handEdited, handLines, files, capabilities, notes };
  let said = false;
  const ask = (input) =>
    askWithBlock(engine, { ...input, systemPrompt }, "draft", {
      onSay: (text) => { said = true; onSay(text); }, signal, traceId, meter: { source: "sketcher", agentId },
    });
  const replay = () => ask({ message: buildTurnMessage({ ...turn, earlier: chat }) });

  const reply = sessionId
    ? await ask({ message: buildTurnMessage(turn), resumeSessionId: sessionId }).catch((error) => {
      if (said || error.kind !== "failed") throw error;
      log.warn("creatorTurn", "resume failed, replaying the saved chat", { traceId, sessionId, lines: chat.length, error });
      return replay();
    })
    : await replay();
  const answer = await toolStep({ ...reply, patch: knownKeys(reply.patch, traceId) }, { files, readCopy, ask, onSay, askFolder, traceId });
  const patch = knownKeys(answer.patch, traceId);
  return { ...answer, patch, ready: saysReady(patch) };
}

// Only the registry's keys reach the app; any other is dropped with a log line.
function knownKeys(patch, traceId) {
  if (!patch) return patch;
  const unknown = Object.keys(patch).filter((key) => !TOOL_KEYS.includes(key));
  if (!unknown.length) return patch;
  log.warn("knownKeys", "unknown draft block keys ignored", { traceId, keys: unknown });
  const kept = Object.fromEntries(Object.entries(patch).filter(([key]) => TOOL_KEYS.includes(key)));
  return Object.keys(kept).length ? kept : null;
}
