// The Sketcher's Instructions as the user set them on the Settings page,
// kept on the user's disk at `<home>/sketcher/instructions.md`. No file
// means the built-in ones (creatorPrompt.mjs DEFAULT_INSTRUCTIONS).
//
// `claude --resume` keeps a session's first system prompt, so every prompt
// carries an `id`: a chat whose session began under another id starts a
// fresh session instead (agents.mjs), and new Instructions apply at once.

import { createHash } from "node:crypto";
import { readFile, rm } from "node:fs/promises";
import { join } from "node:path";
import { buildCreatorPrompt, DEFAULT_INSTRUCTIONS } from "../creatorPrompt.mjs";
import { writeAtomic } from "../agentStore.mjs";
import { BadInput } from "../errors.mjs";
import { createLogger } from "../../log/logger.mjs";

const log = createLogger("sketcherSettings");

export const promptIdOf = (text) => createHash("sha256").update(text).digest("hex").slice(0, 12);
// Sessions saved before prompts had ids all began under the built-in prompt.
export const DEFAULT_PROMPT_ID = promptIdOf(buildCreatorPrompt());

export function createSketcherSettings({ home }) {
  const file = join(home, "sketcher", "instructions.md");

  // → the saved text, or null when the user never saved any.
  async function readSaved() {
    try {
      return await readFile(file, "utf8");
    } catch (error) {
      if (error.code === "ENOENT") return null;
      throw new Error(`Couldn't read the Sketcher's instructions: ${error.message}`, { cause: error });
    }
  }

  // → { text, isDefault }. Saved text equal to the built-in counts as the built-in.
  async function getInstructions() {
    const saved = await readSaved();
    return saved === null ? { text: DEFAULT_INSTRUCTIONS, isDefault: true } : { text: saved, isDefault: saved === DEFAULT_INSTRUCTIONS.trim() };
  }

  // "Use the original": forget the saved text. → { text: built-in, isDefault: true }
  async function resetInstructions() {
    await rm(file, { force: true });
    log.info("resetInstructions", "back to the built-in");
    return getInstructions();
  }

  async function saveInstructions(text) {
    if (typeof text !== "string" || !text.trim()) throw new BadInput("`text` must be the Sketcher's instructions, not empty.");
    await writeAtomic(file, text.trim());
    log.info("saveInstructions", "saved", { chars: text.trim().length });
    return getInstructions();
  }

  // → { text, id }: the full system prompt a Sketcher turn runs with now.
  async function systemPrompt() {
    const text = buildCreatorPrompt((await getInstructions()).text);
    return { text, id: promptIdOf(text) };
  }

  return { getInstructions, saveInstructions, resetInstructions, systemPrompt };
}
