// An agent file's knowledge → the new agent's searchable knowledge, built as
// the Knowledge workflow leaves it: knowledge.md, knowledge/index.json, one
// Knowledge file per chunk source with its plain-text copy, and the
// workflow's fingerprint, so the agent counts as built and talks with it at once.

import { INDEX } from "../knowledge/knowledgeBase.mjs";
import { KNOWLEDGE_FILE } from "../knowledge/merge.mjs";
import { sourceCopyOf } from "../sourceText/memory.mjs";
import { feedFingerprint } from "../workflows/gate.mjs";
import { unpackKnowledge } from "./knowledgePack.mjs";

// chunks: [{ source, text }] → Map<source, its texts joined>, in first-seen order.
function copiesOf(chunks) {
  const copies = new Map();
  for (const { source, text } of chunks) copies.set(source, copies.has(source) ? `${copies.get(source)}\n\n${text}` : text);
  return copies;
}

const fileOf = (source, copy, addedAt) =>
  ({ path: source, name: source, size: Buffer.byteLength(copy), feeds: ["rag"], baked: ["rag"], text: "ok", embed: "ok", addedAt });

// file: openAgentFile's result. → { chunks: count, reembedded }.
export async function importKnowledge({ store, embedder, now }, id, file) {
  const part = file.manifest.knowledge;
  const chunksText = part && file.text(part.chunks);
  if (!chunksText) return { chunks: 0, reembedded: false };
  const { chunks, reembedded } = await unpackKnowledge({ chunksText, vectorBytes: file.bytes(part.embedding?.file), embedding: part.embedding, embedder });
  if (!chunks.length) return { chunks: 0, reembedded: false };
  const index = { model: embedder.model, dims: embedder.dims, chunks: chunks.map(({ source, text, vector }) => ({ file: source, text, vector })) };
  await store.writeText(id, INDEX, JSON.stringify(index));
  await store.writeText(id, KNOWLEDGE_FILE, file.text(part.text) ?? chunks.map((chunk) => chunk.text).join("\n\n"));
  const addedAt = now().toISOString();
  const files = [];
  for (const [source, copy] of copiesOf(chunks)) {
    await store.writeText(id, sourceCopyOf(source), copy);
    files.push(fileOf(source, copy, addedAt));
  }
  await store.saveDraft(id, { files, workflows: { knowledge: feedFingerprint(id, "knowledge", files) } });
  return { chunks: chunks.length, reembedded };
}
