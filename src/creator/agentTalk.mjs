// Talking to a kept agent (G4): the agent itself answers, from its system
// prompt, skill bodies and files, and the passages of its Knowledge files
// that a search finds for the message (talkPrompt.mjs). The
// talks are kept in the talk book (talks/talkBook.mjs); they never change
// the draft or the files.

import { askWithBlock } from "./askWithBlock.mjs";
import { buildTalkMessage, buildTalkPrompt, sourcesOf, usedOf } from "./talkPrompt.mjs";
import { createLogger } from "../log/logger.mjs";
import { BadInput, CantEmbed, NotBuilt } from "./errors.mjs";
import { isBuilt } from "./workflows/gate.mjs";
import { CONTEXT_FILE } from "./persona/personaBuilder.mjs";

const log = createLogger("agentTalk");
const TALK_CONTEXT = 40; // earlier lines the agent sees again
const FILE_CAP = 100_000; // characters per file
const TOTAL_CAP = 400_000; // characters over all files

// Knowledge files are searched, not inlined: only skill files go in whole.
const feedsTalk = (file) => !file.removed && file.text === "ok" && file.feeds.some((feed) => feed.startsWith("skill:"));

// `memory` (sourceText/memory.mjs) holds the files' plain-text copies:
// talk reads those, never the originals. `knowledge` finds the passages
// of the agent's Knowledge files closest to what the user says. `book`
// keeps the talks (talks/talkBook.mjs).
export function createTalk({ store, engine, memory, knowledge, book, now = () => new Date() }) {
  // A model that can't run leaves the answer without excerpts, never fails it.
  async function excerptsFor(id, message, traceId) {
    try {
      return (await knowledge.retrieve(id, message)).map(({ file, text }) => ({ file, text }));
    } catch (error) {
      if (!(error instanceof CantEmbed)) throw error;
      log.warn("excerptsFor", "model can't run, no excerpts", { id, reason: error.reason, error: error.cause ?? error, traceId });
      return [];
    }
  }

  async function skillsOf(id, record) {
    return Promise.all((record.skills ?? []).map(async (skill) => ({ name: skill.name, body: await store.readText(id, `skills/${skill.id}/SKILL.md`) })));
  }

  // Each kept skill-file copy until the cap. knowledge.md is not here: it
  // merges the Knowledge files, which reach talk as passages instead. A copy
  // gone missing is logged and left out, never fatal.
  async function filesOf(id, record, traceId) {
    const files = [];
    let total = 0;
    for (const file of (record.files ?? []).filter(feedsTalk)) {
      if (total >= TOTAL_CAP) break;
      const text = await memory.readCopy(id, file.path);
      if (!text) {
        log.warn("filesOf", "copy missing, left out", { id, path: file.path, traceId });
        continue;
      }
      const kept = text.slice(0, Math.min(FILE_CAP, TOTAL_CAP - total));
      files.push({ path: file.path, text: kept });
      total += kept.length;
    }
    return files;
  }

  // Only a fully built agent talks, created or not: the user tries it on
  // /new before Finish. Else a plain 400 (a draft) / 409 (a kept agent whose
  // files changed) before any stream.
  async function canTalk(id) {
    const record = await store.loadAgent(id);
    if (isBuilt(id, record)) return record;
    if (record.draft.status !== "saved") throw new BadInput("Build the agent first, then talk to it.");
    throw new NotBuilt(id);
  }

  return {
    canTalk,

    // → { say, used: [{ kind, name }], sources: [{ file, passage }], talkId }
    // (no sources = the agent's own view). Never resumed: each call gets the
    // newest system prompt, with the earlier talk in the message. `talkId`
    // picks the talk (default: the open one, or a new one). `from` says
    // where the user talks from, for token usage: "test-ground" (the build
    // screen) or "conversations" (the agent's own page).
    async talk(id, message, { talkId, onSay, signal, traceId, from = "conversations" } = {}) {
      const askedAt = now().toISOString();
      const record = await canTalk(id);
      const earlier = talkId ? (await book.read(id, talkId)).lines : await book.openLines(id);
      const systemPrompt = await store.readText(id, "system-prompt.md");
      const context = await store.readText(id, CONTEXT_FILE);
      const skills = await skillsOf(id, record);
      const files = await filesOf(id, record, traceId);
      const excerpts = await excerptsFor(id, message, traceId);
      const input = {
        message: buildTalkMessage({ message, talk: earlier.slice(-TALK_CONTEXT) }),
        systemPrompt: buildTalkPrompt({ systemPrompt, draft: record.draft, context, skills, files, excerpts }),
      };
      const reply = await askWithBlock(engine, input, "used", { onSay, signal, traceId, meter: { source: from, agentId: id } });
      const used = usedOf(reply.patch, { skills, files, excerpts });
      const sources = sourcesOf(reply.patch, excerpts);
      const kept = await book.append(id, [{ who: "you", text: message, at: askedAt }, { who: "agent", text: reply.say, used, sources }], { talkId });
      return { say: reply.say, used, sources, talkId: kept.id };
    },
  };
}
