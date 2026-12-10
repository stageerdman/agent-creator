// An agent file → a new agent (spec §6). Never overwrites: a clash (same
// name or same file id) comes back as { clash } unless the caller asked to
// keep both, then the new one takes the next free name. A broken file is a
// BadAgentFile before anything is written.

import { randomBytes } from "node:crypto";
import { summary } from "../agentSummary.mjs";
import { BadInput } from "../errors.mjs";
import { createLogger } from "../../log/logger.mjs";
import { FACE } from "./exportAgent.mjs";
import { importKnowledge } from "./importKnowledge.mjs";
import { findClash, freeName } from "./nameClash.mjs";
import { openAgentFile } from "./openAgentFile.mjs";
import { unpackSkill } from "./skillPack.mjs";

const log = createLogger("agentFile");
export const CLASH_CHOICES = ["keep-both"];
const PNG_SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47]);
const isPng = (bytes) => Boolean(bytes) && bytes.subarray(0, 4).equals(PNG_SIGNATURE);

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
  // Everything the file holds goes into the fresh agent `id`. → { reembedded, skippedSkills }.
  async function fill(id, file, { name, fileId }) {
    const { manifest } = file;
    const instructions = file.text(manifest.instructions) ?? "";
    await store.writeText(id, "system-prompt.md", instructions);
    const { skills, skipped } = await importSkills(store, id, file, now().toISOString());
    const draft = { name, persona: "", instructions, description: manifest.description, status: "draft" };
    await store.saveDraft(id, { draft, skills, fileId, ...(manifest.look && { look: manifest.look }) });
    const face = file.bytes(manifest.face);
    if (isPng(face)) await store.keepOriginal(id, FACE, face);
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
    const result = await fill(id, file, as).catch(async (error) => {
      await store.deleteAgent(id); // no half-imported agent left on Home
      throw error;
    });
    log.info("importAgent", "agent imported", { traceId, id, name: as.name, ...result });
    return { agent: summary(await store.loadAgent(id)), ...result };
  }

  return { importAgent };
}
