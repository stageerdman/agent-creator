// `agent.json`, the one manifest of an agent file (spec §5.3). Writing: the
// parts an export made → the manifest. Reading: the manifest's text → the
// few fields an import trusts, checked. Unknown fields are ignored so newer
// minor versions still open; a newer major version is refused.

import { BadAgentFile } from "../errors.mjs";

export const SPEC_VERSION = "1.0";
export const APP_KEY = "agent-creator";
export const INSTRUCTIONS = "instructions.md";
const MAX_NAME = 100;

// parts: { fileId, name, description, createdAt, updatedAt, look,
// face?: { file, kind }, knowledge?: { text?, chunks, count, embedding? }, skills: [folder] }.
export function buildManifest({ fileId, name, description, createdAt, updatedAt, look, face, knowledge, skills }) {
  return {
    agentFile: SPEC_VERSION,
    id: fileId,
    name,
    description,
    createdAt,
    updatedAt,
    instructions: INSTRUCTIONS,
    ...(face && { face }),
    ...(knowledge && { knowledge }),
    skills,
    extensions: { [APP_KEY]: { seed: look.seed, traits: look.traits ?? {}, bornAt: look.bornAt ?? null } },
  };
}

const text = (value) => (typeof value === "string" ? value : "");
// A path inside the file, as the manifest names it; anything odd is dropped.
const innerPath = (value) => (typeof value === "string" && value && !value.startsWith("/") && !value.split("/").includes("..") ? value : null);

function parsed(json) {
  try {
    const manifest = JSON.parse(json);
    if (manifest && typeof manifest === "object" && !Array.isArray(manifest)) return manifest;
  } catch (error) {
    throw new BadAgentFile("agent.json is not valid JSON", error);
  }
  throw new BadAgentFile("agent.json is not a JSON object");
}

function requireVersion(version) {
  const major = Number(/^(\d+)\.\d+$/.exec(text(version))?.[1]);
  if (!Number.isInteger(major)) throw new BadAgentFile("agent.json has no agentFile version");
  if (major > Number(SPEC_VERSION.split(".")[0])) throw new BadAgentFile(`it is Agent File ${version}, newer than this app reads (${SPEC_VERSION})`);
}

function requireName(name) {
  const clean = text(name).trim();
  if (!clean) throw new BadAgentFile("agent.json has no name");
  return clean.slice(0, MAX_NAME);
}

// Only our own app's seed is ours to redraw; another app's extension is ignored.
function lookOf(extension) {
  const seed = text(extension?.seed).trim();
  if (!seed) return null;
  const traits = extension.traits && typeof extension.traits === "object" ? extension.traits : {};
  return { seed, traits, bornAt: text(extension.bornAt) || null };
}

function knowledgeOf(knowledge) {
  const chunks = innerPath(knowledge?.chunks);
  if (!chunks) return null;
  const embedding = knowledge.embedding;
  return {
    text: innerPath(knowledge.text),
    chunks,
    embedding: innerPath(embedding?.file) ? { file: embedding.file, model: text(embedding.model), dims: Number(embedding.dims) } : null,
  };
}

// → { fileId, name, description, instructions, face, knowledge, skills, look, createdAt }.
export function readManifest(json) {
  const manifest = parsed(json);
  requireVersion(manifest.agentFile);
  const instructions = innerPath(manifest.instructions);
  if (!instructions) throw new BadAgentFile("agent.json names no instructions file");
  return {
    fileId: text(manifest.id).trim() || null,
    name: requireName(manifest.name),
    description: text(manifest.description).trim(),
    instructions,
    face: innerPath(manifest.face?.file),
    knowledge: knowledgeOf(manifest.knowledge),
    skills: Array.isArray(manifest.skills) ? manifest.skills.map(innerPath).filter(Boolean) : [],
    look: lookOf(manifest.extensions?.[APP_KEY]),
  };
}
