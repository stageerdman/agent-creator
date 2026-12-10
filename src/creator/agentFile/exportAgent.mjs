// One agent → one agent file (spec §5): agent.json, instructions.md, its
// face when it has a picture, its knowledge chunks (+ vectors) and its
// skills. Read-only: exporting never changes the agent.

import { describe } from "../agentSummary.mjs";
import { FACE_FILE } from "../face/face.mjs";
import { INDEX } from "../knowledge/knowledgeBase.mjs";
import { KNOWLEDGE_FILE } from "../knowledge/merge.mjs";
import { agentIdentity } from "../talkPrompt.mjs";
import { createLogger } from "../../log/logger.mjs";
import { fileIdOf } from "./fileId.mjs";
import { packKnowledge } from "./knowledgePack.mjs";
import { buildManifest, INSTRUCTIONS } from "./manifest.mjs";
import { MANIFEST } from "./safePaths.mjs";
import { packSkills, slugOf } from "./skillPack.mjs";
import { writeZip } from "./zipWrite.mjs";

const log = createLogger("agentFile");
export const EXTENSION = ".agent";
const UNTITLED = "Untitled";

// The kept photo (face/face.mjs), as the file's face; null for a firefly icon,
// which travels as `look.seed` and is drawn again on import.
const photoOf = async (store, record) => (record.face?.v ? store.readBytes(record.id, FACE_FILE) : null);

async function knowledgeOf(store, id) {
  const index = await store.readText(id, INDEX);
  return packKnowledge(index ? JSON.parse(index) : null, await store.readText(id, KNOWLEDGE_FILE));
}

const skillsOf = async (store, record) =>
  packSkills(await Promise.all((record.skills ?? []).map(async (skill) => ({ name: skill.name, body: await store.readText(record.id, `skills/${skill.id}/SKILL.md`) }))));

export function createExporter({ store }) {
  // → { fileName: "<slug>.agent", bytes: Buffer }.
  async function exportAgent(id, { traceId } = {}) {
    const record = await store.loadAgent(id);
    const name = record.draft.name.trim() || UNTITLED;
    const instructions = agentIdentity({ systemPrompt: await store.readText(id, "system-prompt.md"), draft: record.draft });
    const face = await photoOf(store, record);
    const knowledge = await knowledgeOf(store, id);
    const skills = await skillsOf(store, record);
    const manifest = buildManifest({
      fileId: fileIdOf(record), name, description: describe(record.draft), createdAt: record.createdAt, updatedAt: record.updatedAt, look: record.look,
      face: face && { file: FACE_FILE, kind: "photo" }, knowledge: knowledge?.manifest, skills: skills.map((skill) => skill.folder),
    });
    const bytes = writeZip([
      { name: MANIFEST, bytes: JSON.stringify(manifest, null, 2) },
      { name: INSTRUCTIONS, bytes: instructions },
      ...(face ? [{ name: FACE_FILE, bytes: face }] : []),
      ...(knowledge?.files ?? []),
      ...skills.map((skill) => skill.file),
    ]);
    log.info("exportAgent", "agent exported", { traceId, id, bytes: bytes.length, chunks: knowledge?.manifest.count ?? 0, skills: skills.length });
    return { fileName: `${slugOf(name, "agent")}${EXTENSION}`, bytes };
  }

  return { exportAgent };
}
