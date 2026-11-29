// One creator turn: prompt from the current draft → streaming engine call →
// chat text without the draft block, plus the patch the creator proposed.
// Applying the patch is the caller's job, so it lands on the freshest draft.

import { buildCreatorPrompt, buildTurnMessage } from "./creatorPrompt.mjs";
import { saysReady } from "./creatorReply.mjs";
import { askWithBlock } from "./askWithBlock.mjs";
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
  { engine, onSay = () => {}, signal, traceId },
) {
  const turn = { message, draft, handEdited, handLines, files, capabilities };
  let said = false;
  const ask = (input) =>
    askWithBlock(engine, { ...input, systemPrompt }, "draft", {
      onSay: (text) => { said = true; onSay(text); }, signal, traceId,
    });
  const replay = () => ask({ message: buildTurnMessage({ ...turn, earlier: chat }) });

  const reply = sessionId
    ? await ask({ message: buildTurnMessage(turn), resumeSessionId: sessionId }).catch((error) => {
      if (said || error.kind !== "failed") throw error;
      log.warn("creatorTurn", "resume failed, replaying the saved chat", { traceId, sessionId, lines: chat.length, error });
      return replay();
    })
    : await replay();
  return { ...reply, ready: saysReady(reply.patch) };
}
