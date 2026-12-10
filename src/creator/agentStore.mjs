// Saves agents on the user's disk, never in the repo (CLAUDE.md: personal
// material). One folder per agent, `<home>/agents/<id>/agent.json`, so P3
// can later keep the agent's materials next to it.
//
// Record: { id, draft, sessionId, promptId?, handEdited, handLines?, files?, skills?, chat?, talk?, talks?, openTalk?, look?, face?, createdAt, updatedAt, savedAt? }.
// `look` is what the icon is drawn from: { seed, firstSeed, traits, bornAt } (look.mjs).
// `talks`/`openTalk` index the talks with the kept agent (talks/talkBook.mjs);
// their lines live in `talks/<talkId>.json`.
// `promptId` is the Sketcher prompt its session began under (sketcher/sketcherSettings.mjs).
// `chat` is what the Sketcher panel shows again on a reload: [{ who, text }].
// `talk` is the one talk of records from before the talk book (moved on first use).
// `files` is the DNA file list (see files.mjs): paths, sizes, feeds and
// added-at stamps, never content. Texts the agent is built into (its system
// prompt, knowledge, skill bodies) are files in the same folder (readText),
// and so is the plain-text copy of every used file (sourceText/memory.mjs).

import { randomBytes } from "node:crypto";
import { mkdir, readdir, readFile, rename, rm, writeFile } from "node:fs/promises";
import { homedir } from "node:os";
import { dirname, isAbsolute, join } from "node:path";
import { emptyDraft, markKept } from "./draft.mjs";
import { AgentNotFound, BadInput } from "./errors.mjs";
import { newLook, settledLook } from "./look.mjs";
import { createLogger } from "../log/logger.mjs";

const log = createLogger("agentStore");
// Ids are ours (hex), so anything else is unknown, never a path to follow.
const ID_PATTERN = /^[0-9a-f]{12}$/;

export function defaultHome(env = process.env) {
  return env.AGENT_CREATOR_HOME || join(homedir(), ".agent-creator");
}

export function createAgentStore({ home = defaultHome(), now = () => new Date() } = {}) {
  const agentsDir = join(home, "agents");
  const fileOf = (id) => join(agentsDir, id, "agent.json");

  async function write(record) {
    await writeAtomic(fileOf(record.id), JSON.stringify(record, null, 2));
    return record;
  }

  // A text file of the agent's own ("system-prompt.md", "skills/<id>/SKILL.md").
  async function textFileOf(id, rel) {
    await readRecord(id); // unknown or odd id → AgentNotFound
    if (typeof rel !== "string" || !rel || isAbsolute(rel) || rel.split(/[\\/]/).some((part) => part === ".." || part === "")) {
      throw new BadInput(`Not a file inside the agent: ${JSON.stringify(rel)}.`);
    }
    return join(agentsDir, id, rel);
  }

  async function readRecord(id) {
    if (!ID_PATTERN.test(id)) throw new AgentNotFound(id);
    try {
      return JSON.parse(await readFile(fileOf(id), "utf8"));
    } catch (error) {
      if (error.code === "ENOENT") throw new AgentNotFound(id);
      throw new Error(`Couldn't read agent ${id}: ${error.message}`, { cause: error });
    }
  }

  // An agent from before P7 gets its icon seed on its first load, written back
  // once (look.mjs settledLook). Not a user change: `updatedAt` stays.
  async function loadAgent(id) {
    const record = await readRecord(id);
    const look = settledLook(record);
    if (look === record.look) return record;
    log.info("loadAgent", "icon seed settled", { id, seed: look.seed });
    return write({ ...record, look });
  }

  async function update(id, changes) {
    const record = await loadAgent(id);
    return write({ ...record, ...changes, updatedAt: now().toISOString() });
  }

  return {
    // Where the app keeps its own files; its settings live next to the agents.
    home,

    async createAgent() {
      const stamp = now().toISOString();
      const id = randomBytes(6).toString("hex");
      return write({ id, draft: emptyDraft(), sessionId: null, handEdited: [], look: newLook(id), createdAt: stamp, updatedAt: stamp });
    },

    loadAgent,

    // The autosave. `draft.status` is whatever the caller computed:
    // applyPatch already turns a changed kept agent back into a draft.
    // Fields left out stay as they are.
    // `instructionsFrom`: { files, lines } the persona build wrote the instructions from.
    // `workflows`: { [name]: feed fingerprint of its last build } (workflows/run.mjs).
    // `build`: { state, category, startedAt, endedAt?, updatedAt } of the last Build (build/build.mjs).
    // `face`: { v } while a photo is kept as face.jpg, null once removed (face/face.mjs).
    // `fileId`: the UUID of the agent file it was imported from (agentFile/).
    saveDraft: (id, { draft, sessionId, promptId, handEdited, handLines, files, skills, chat, talk, talks, openTalk, look, face, instructionsFrom, workflows, build, fileId }) =>
      update(id, definedOnly({ draft, sessionId, promptId, handEdited, handLines, files, skills, chat, talk, talks, openTalk, look, face, instructionsFrom, workflows, build, fileId })),

    // A text the agent keeps next to its record; "" when never written.
    async readText(id, rel) {
      const file = await textFileOf(id, rel);
      try {
        return await readFile(file, "utf8");
      } catch (error) {
        if (error.code === "ENOENT") return "";
        throw new Error(`Couldn't read ${rel} of agent ${id}: ${error.message}`, { cause: error });
      }
    },

    // Bytes the agent keeps (its face.png); null when never written.
    async readBytes(id, rel) {
      const file = await textFileOf(id, rel);
      try {
        return await readFile(file);
      } catch (error) {
        if (error.code === "ENOENT") return null;
        throw new Error(`Couldn't read ${rel} of agent ${id}: ${error.message}`, { cause: error });
      }
    },

    async writeText(id, rel, text) {
      await writeAtomic(await textFileOf(id, rel), text);
    },

    // Bytes the page handed over that only a run can read (audio, scans):
    // kept in the agent's folder so the run has an original. → its path.
    pathIn: textFileOf,

    async keepOriginal(id, rel, bytes) {
      const file = await textFileOf(id, rel);
      await writeAtomic(file, bytes);
      return file;
    },

    // Never written is fine: deleting is idempotent.
    async deleteText(id, rel) {
      await rm(await textFileOf(id, rel), { force: true });
    },

    // `savedAt` is the first save only: saving again never moves it.
    async markSaved(id) {
      const record = await loadAgent(id);
      return update(id, { draft: markKept(record.draft), savedAt: record.savedAt ?? now().toISOString() });
    },

    // Removes the agent's whole folder. Only our own folder: the user's
    // files are listed by path in the record, never copied in, so they stay.
    async deleteAgent(id) {
      await readRecord(id); // unknown or odd id → AgentNotFound, never a path to follow
      await rm(join(agentsDir, id), { recursive: true, force: true });
    },

    // Newest first. A broken file is logged and skipped so one bad agent
    // can't hide all the others.
    async listAgents() {
      const ids = await readdir(agentsDir).catch((error) => (error.code === "ENOENT" ? [] : Promise.reject(error)));
      const records = [];
      for (const id of ids.filter((name) => ID_PATTERN.test(name))) {
        try {
          records.push(await loadAgent(id));
        } catch (error) {
          log.warn("listAgents", "skipped unreadable agent", { id, error });
        }
      }
      return records.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
    },
  };
}

// Temp file + rename: a crash mid-write never leaves half a file.
// Shared with the Sketcher's settings (sketcher/sketcherSettings.mjs).
export async function writeAtomic(file, text) {
  await mkdir(dirname(file), { recursive: true });
  const temp = `${file}.${randomBytes(4).toString("hex")}.tmp`;
  await writeFile(temp, text);
  await rename(temp, file);
}

function definedOnly(fields) {
  return Object.fromEntries(Object.entries(fields).filter(([, value]) => value !== undefined));
}
