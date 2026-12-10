// The agent's searchable knowledge ⇄ the file's `knowledge/` folder (spec
// §5.4). The chunk texts are the truth (`chunks.jsonl`); the vectors are a
// cache (`vectors.f32`, little-endian float32, row i = chunk i) used again
// only by the same model with the same size. Never a user path: a chunk's
// `source` is a file name.

import { BadAgentFile } from "../errors.mjs";

export const KNOWLEDGE_TEXT = "knowledge/knowledge.md";
export const CHUNKS = "knowledge/chunks.jsonl";
export const VECTORS = "knowledge/vectors.f32";
const FLOAT_BYTES = 4;
const UNIT_SLACK = 1e-3;
export const UNNAMED_SOURCE = "knowledge";

// "notes/week 1.md" → "week 1.md". Control characters never travel.
export function sourceName(path) {
  const name = String(path ?? "").split(/[\\/]/).pop().replace(/[\u0000-\u001f\u007f]/g, "").trim();
  return name === "." || name === ".." || !name ? UNNAMED_SOURCE : name;
}

const isUnit = (vector) => Math.abs(Math.hypot(...vector) - 1) < UNIT_SLACK;

function vectorBytes(chunks, dims) {
  const bytes = Buffer.alloc(chunks.length * dims * FLOAT_BYTES);
  chunks.forEach((chunk, row) => chunk.vector.forEach((value, col) => bytes.writeFloatLE(value, (row * dims + col) * FLOAT_BYTES)));
  return bytes;
}

// The index's chunks all carry `dims` numbers: else no vectors travel.
const vectorsFit = ({ chunks, dims }) => Number.isInteger(dims) && dims > 0 && chunks.every((chunk) => chunk.vector?.length === dims);

// index: knowledgeBase's { model, dims, chunks: [{ file, text, vector }] };
// text: knowledge.md. → { files: [{ name, bytes }], manifest } or null with no chunks.
export function packKnowledge(index, text) {
  const chunks = index?.chunks ?? [];
  if (!chunks.length) return null;
  const lines = chunks.map((chunk, i) => JSON.stringify({ id: `c${String(i + 1).padStart(4, "0")}`, text: chunk.text, source: sourceName(chunk.file) }));
  const files = [{ name: CHUNKS, bytes: `${lines.join("\n")}\n` }];
  const manifest = { chunks: CHUNKS, count: chunks.length };
  if (text) {
    files.unshift({ name: KNOWLEDGE_TEXT, bytes: text });
    manifest.text = KNOWLEDGE_TEXT;
  }
  if (vectorsFit(index)) {
    files.push({ name: VECTORS, bytes: vectorBytes(chunks, index.dims) });
    manifest.embedding = { file: VECTORS, model: index.model, dims: index.dims, dtype: "float32-le", normalized: isUnit(chunks[0].vector) };
  }
  return { files, manifest };
}

function chunkOf(line, at) {
  try {
    const chunk = JSON.parse(line);
    if (typeof chunk?.text === "string" && chunk.text.trim()) return { source: sourceName(chunk.source), text: chunk.text };
  } catch (error) {
    throw new BadAgentFile(`${CHUNKS} line ${at + 1} is not JSON`, error);
  }
  throw new BadAgentFile(`${CHUNKS} line ${at + 1} has no text`);
}

// chunks.jsonl → [{ source, text }] in order; blank lines are skipped.
export const readChunks = (jsonl) => jsonl.split("\n").map((line) => line.trim()).map((line, at) => (line ? chunkOf(line, at) : null)).filter(Boolean);

function rowsOf(bytes, count, dims) {
  return Array.from({ length: count }, (_, row) => Array.from({ length: dims }, (_, col) => bytes.readFloatLE((row * dims + col) * FLOAT_BYTES)));
}

// The cached vectors, or null when this embedder must make its own.
export function cachedVectors({ bytes, embedding, count, embedder }) {
  if (!bytes || !embedding) return null;
  const same = embedding.model === embedder.model && embedding.dims === embedder.dims;
  return same && bytes.length === count * embedding.dims * FLOAT_BYTES ? rowsOf(bytes, count, embedding.dims) : null;
}

// → { chunks: [{ source, text, vector }], reembedded }. Vectors never fail an import.
export async function unpackKnowledge({ chunksText, vectorBytes: bytes, embedding, embedder }) {
  const chunks = readChunks(chunksText);
  if (!chunks.length) return { chunks, reembedded: false };
  const cached = cachedVectors({ bytes, embedding, count: chunks.length, embedder });
  const vectors = cached ?? (await embedder.embedPassages(chunks.map((chunk) => chunk.text)));
  return { chunks: chunks.map((chunk, i) => ({ ...chunk, vector: Array.from(vectors[i]) })), reembedded: !cached };
}
