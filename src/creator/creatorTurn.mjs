// One creator turn: prompt from the current draft → streaming engine call →
// chat text without the draft block, plus the patch the creator proposed.
// Applying the patch is the caller's job, so it lands on the freshest draft.

import { buildCreatorPrompt, buildTurnMessage } from "./creatorPrompt.mjs";
import { saysReady } from "./creatorReply.mjs";
import { askWithBlock } from "./askWithBlock.mjs";
import { askedReads, readAsked, readMessage } from "./sketcher/readAsked.mjs";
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
  { message, draft, handEdited, handLines, files, capabilities, sessionId, chat = [], systemPrompt = buildCreatorPrompt() },
  { engine, onSay = () => {}, signal, traceId, readCopy, agentId },
) {
  const turn = { message, draft, handEdited, handLines, files, capabilities };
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
  const answer = await readStep({ ...reply, patch: knownKeys(reply.patch, traceId) }, { files, readCopy, ask, onSay });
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

// F15: when the block asks to "read" files, one more step of the same
// session gets their text and answers. Its words follow the first ones;
// its block's keys win over the first block's.
async function readStep(reply, { files, readCopy, ask, onSay }) {
  const wanted = readCopy ? askedReads(reply.patch?.read, files) : [];
  if (!wanted.length) return reply;
  const reads = await readAsked(wanted, readCopy);
  log.info("creatorTurn", "read files on request", { paths: wanted.map((file) => file.path) });
  if (reply.say) onSay("\n\n");
  const next = await ask({ message: readMessage(reads), resumeSessionId: reply.sessionId });
  const { read: _read, ...first } = reply.patch;
  const patch = { ...first, ...(next.patch ?? {}) };
  delete patch.read;
  const say = [reply.say, next.say].filter(Boolean).join("\n\n");
  return { say, patch: Object.keys(patch).length ? patch : null, sessionId: next.sessionId ?? reply.sessionId };
}
