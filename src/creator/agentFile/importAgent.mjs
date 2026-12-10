// An agent file → a new agent (spec §6). Never overwrites: a clash (same
// name or same file id) comes back as { clash } unless the caller asked to
// keep both, then the new one takes the next free name. A broken file is a
// BadAgentFile before anything is written.

import { randomBytes } from "node:crypto";
import { summary } from "../agentSummary.mjs";
import { BadInput } from "../errors.mjs";
import { createLogger } from "../../log/logger.mjs";
import { createFace } from "../face/face.mjs";
import { importKnowledge } from "./importKnowledge.mjs";
import { readChunks } from "./knowledgePack.mjs";
import { findClash, freeName } from "./nameClash.mjs";
import { openAgentFile } from "./openAgentFile.mjs";
import { unpackSkill } from "./skillPack.mjs";

const log = createLogger("agentFile");
export const CLASH_CHOICES = ["keep-both"];

// A JPEG or PNG face → a data: URL the page can show before import; anything else → null.
function dataUrlOf(bytes) {
  if (!bytes || bytes.length < 4) return null;
  const type = bytes[0] === 0xff && bytes[1] === 0xd8 ? "image/jpeg" : bytes.readUInt32BE(0) === 0x89504e47 ? "image/png" : null;
  return type && `data:${type};base64,${bytes.toString("base64")}`;
}

// The file's face, kept as the agent's photo when the face module's own check
// takes it (512×512 JPEG). Any other picture is left out: the firefly icon
// from `look.seed` shows instead, and the import still succeeds.
async function importFace(faces, id, bytes, traceId) {
  if (!bytes) return false;
  try {
    await faces.setPhoto(id, bytes, { traceId });
    return true;
  } catch (error) {
    if (!(error instanceof BadInput)) throw error;
    log.info("importFace", "face left out", { traceId, id, reason: error.message });
    return false;
  }
}

// → { skills: [record], skipped: [folder] }; each body written under its own id.
async function importSkills(store, id, file, stamp) {
  const skills = [];
  const skipped = [];
  for (const folder of file.manifest.skills) {
    const skill = unpackSkill(folder, file.text(`${folder}/SKILL.md`) ?? "");
    if (!skill) {
      skipped.push(folder);
      continue;
    }
    const record = { id: randomBytes(4).toString("hex"), name: skill.name, createdAt: stamp, updatedAt: stamp };
    await store.writeText(id, `skills/${record.id}/SKILL.md`, skill.body);
    skills.push(record);
  }
  return { skills, skipped };
}

export function createImporter({ store, embedder, now = () => new Date() }) {
  const faces = createFace({ store });

  // Everything the file holds goes into the fresh agent `id`. → { reembedded, skippedSkills }.
  async function fill(id, file, { name, fileId }, traceId) {
    const { manifest } = file;
    const instructions = file.text(manifest.instructions) ?? "";
    await store.writeText(id, "system-prompt.md", instructions);
    const { skills, skipped } = await importSkills(store, id, file, now().toISOString());
    const draft = { name, persona: "", instructions, description: manifest.description, status: "draft" };
    await store.saveDraft(id, { draft, skills, fileId, ...(manifest.look && { look: manifest.look }) });
    await importFace(faces, id, file.bytes(manifest.face), traceId);
    const knowledge = await importKnowledge({ store, embedder, now }, id, file);
    await store.markSaved(id);
    return { reembedded: knowledge.reembedded, skippedSkills: skipped };
  }

  // bytes: the file. clash: "keep-both" to import next to a clashing agent.
  // → { clash: { name, existingId } } | { agent (Home row), reembedded, skippedSkills }.
  async function importAgent(bytes, { clash, traceId } = {}) {
    if (clash !== undefined && !CLASH_CHOICES.includes(clash)) throw new BadInput(`\`clash\` must be one of ${CLASH_CHOICES.join(", ")}.`);
    const file = openAgentFile(bytes);
    const { manifest } = file;
    const records = await store.listAgents();
    const existing = findClash(records, manifest);
    if (existing && !clash) return { clash: { name: manifest.name, existingId: existing.id } };
    // A copy kept next to its original is its own agent from now on: no shared file id.
    const as = { name: freeName(manifest.name, records), fileId: existing ? undefined : manifest.fileId ?? undefined };
    const { id } = await store.createAgent();
    const result = await fill(id, file, as, traceId).catch(async (error) => {
      await store.deleteAgent(id); // no half-imported agent left on Home
      throw error;
    });
    log.info("importAgent", "agent imported", { traceId, id, name: as.name, ...result });
    return { agent: summary(await store.loadAgent(id)), ...result };
  }

  // What the file would add, read without writing anything (the Import panel shows it first).
  // → { name, description, look, photo (data: URL or null), sources: [file name], skills: count, clash? }.
  async function previewAgent(bytes) {
    const file = openAgentFile(bytes);
    const { manifest } = file;
    const existing = findClash(await store.listAgents(), manifest);
    const chunksText = manifest.knowledge && file.text(manifest.knowledge.chunks);
    const sources = chunksText ? [...new Set(readChunks(chunksText).map((chunk) => chunk.source))] : [];
    return {
      name: manifest.name, description: manifest.description, look: manifest.look, photo: dataUrlOf(file.bytes(manifest.face)),
      sources, skills: manifest.skills.length, ...(existing && { clash: { name: manifest.name, existingId: existing.id } }),
    };
  }

  return { importAgent, previewAgent };
}
