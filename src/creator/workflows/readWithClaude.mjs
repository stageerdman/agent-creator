// Read with Claude (THREE-TO-THRIVE phase 5): the opt-in fix for a PDF whose
// pages are pictures. One `claude -p` call reads the original with its Read
// tool (that folder only) and writes the words out. Only the user asks for it:
// it costs tokens, so the AI's own decisions never reach here (gate AI_FIXES).
// Metered as `sketcher`, so the Consumption tab keeps its three figures.

import { dirname } from "node:path";
import { BadInput } from "../errors.mjs";
import { createLogger } from "../../log/logger.mjs";
import { outcomeOf } from "../sourceText/memory.mjs";
import { fixesOf, whyOf } from "../sourceText/marks.mjs";

const log = createLogger("readWithClaude");

export const READ_WITH_CLAUDE = "read-with-claude";
const TAG = "pdf-text";
export const CLI_FAILED = "Claude couldn't read this file just now. Nothing changed; try again in a moment.";

export const readPrompt = () =>
  "You turn PDF files into plain text. Read the file you are given with the Read tool, every page, " +
  "and write out all its words in reading order, pictures of pages included. Add nothing of your own. " +
  `Put the text between <${TAG}> and </${TAG}>. If no words can be read, reply <${TAG}></${TAG}>.`;

export const readMessage = (path) => `Read this PDF and write out its text: ${path}`;

// The words between the tags, "" when the reply has none.
export function textOfReply(reply) {
  const found = reply.match(new RegExp(`<${TAG}>([\\s\\S]*?)</${TAG}>`));
  return found ? found[1].trim() : "";
}

function requireReadable(file) {
  if (!fixesOf(file.text).includes(READ_WITH_CLAUDE)) throw new BadInput(`"${file.path}" can't take "${READ_WITH_CLAUDE}" now.`);
  if (!file.source) throw new BadInput(`"${file.path}" has no original on this Mac to read.`);
  return file;
}

// `engine`: the metered one (runClaude). `memory`: sourceText/memory.mjs.
export function createClaudeReader({ engine, memory }) {
  async function ask(id, file, { signal, traceId }) {
    const input = { systemPrompt: readPrompt(), message: readMessage(file.source), readFolder: dirname(file.source) };
    const reply = await engine.runClaude(input, { signal, traceId, meter: { source: "sketcher", agentId: id } });
    return textOfReply(reply.text);
  }

  // → { changed: [path] } when the text is good; { changed: [], problem }
  // when it isn't (the file keeps its reason); { changed: [], error } when
  // the CLI failed (nothing changed). A stop by the caller passes through.
  async function read(id, file, { signal, traceId } = {}) {
    requireReadable(file);
    let text;
    try {
      text = await ask(id, file, { signal, traceId });
    } catch (error) {
      if (error.kind === "cancelled" || error.name === "AbortError") throw error;
      log.error("read", "Claude call failed", { id, path: file.path, traceId, error });
      return { changed: [], error: CLI_FAILED };
    }
    const outcome = await outcomeOf(`${file.path}.txt`, Buffer.from(text));
    if (outcome.mark !== "ok") {
      log.warn("read", "Claude's text not usable", { id, path: file.path, mark: outcome.mark, traceId });
      return { changed: [], problem: { path: file.path, reason: file.text, why: whyOf(file.text) } };
    }
    await memory.saveOutcome(id, file.path, outcome);
    log.info("read", "read with Claude", { id, path: file.path, chars: text.length, traceId });
    return { changed: [file.path] };
  }

  return { read };
}
