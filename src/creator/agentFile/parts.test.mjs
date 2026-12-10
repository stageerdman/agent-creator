import test from "node:test";
import assert from "node:assert/strict";
import { safeEntries } from "./safePaths.mjs";
import { buildManifest, readManifest } from "./manifest.mjs";
import { packKnowledge, unpackKnowledge, sourceName } from "./knowledgePack.mjs";
import { packSkills, unpackSkill, slugOf } from "./skillPack.mjs";
import { createFakeEmbedder, wordVector } from "../knowledge/fakeEmbedder.mjs";
import { BadAgentFile } from "../errors.mjs";

const entry = (name, { size = 1, isSymlink = false } = {}) => ({ name, size, isSymlink, read: () => Buffer.from(name) });

test("safeEntries strips one top folder and skips Finder noise", () => {
  const files = safeEntries([entry("tony/"), entry("tony/agent.json"), entry("tony/skills/a/SKILL.md"), entry("__MACOSX/tony/._agent.json")]);
  assert.deepEqual([...files.keys()], ["agent.json", "skills/a/SKILL.md"]);
});

test("safeEntries refuses zip-slip, absolute paths, symlinks, too big and no manifest", () => {
  const refused = (entries, options) => assert.throws(() => safeEntries(entries, options), BadAgentFile);
  refused([entry("agent.json"), entry("../evil.sh")]);
  refused([entry("agent.json"), entry("skills/../../evil")]);
  refused([entry("agent.json"), entry("/etc/passwd")]);
  refused([entry("agent.json"), entry("C:/x")]);
  refused([entry("agent.json"), entry("a\\..\\b")]);
  refused([entry("agent.json"), entry("face.png", { isSymlink: true })]);
  refused([entry("agent.json", { size: 11 })], { maxTotal: 10 });
  refused([entry("instructions.md")]);
});

const look = { seed: "p7:abc", traits: {}, bornAt: null };

test("manifest round-trips the fields an import trusts", () => {
  const manifest = buildManifest({ fileId: "u-1", name: "Tony", description: "Coach", createdAt: "a", updatedAt: "b", look, skills: ["skills/x"] });
  const read = readManifest(JSON.stringify({ ...manifest, future: true }));
  assert.equal(read.fileId, "u-1");
  assert.equal(read.name, "Tony");
  assert.equal(read.instructions, "instructions.md");
  assert.deepEqual(read.skills, ["skills/x"]);
  assert.equal(read.look.seed, "p7:abc");
});

test("manifest refuses a newer major, no name, no instructions, not JSON", () => {
  const base = { agentFile: "1.3", name: "A", instructions: "instructions.md" };
  assert.doesNotThrow(() => readManifest(JSON.stringify(base)));
  for (const bad of [{ ...base, agentFile: "2.0" }, { ...base, name: " " }, { ...base, instructions: "../x" }, { ...base, agentFile: undefined }]) {
    assert.throws(() => readManifest(JSON.stringify(bad)), BadAgentFile);
  }
  assert.throws(() => readManifest("{nope"), BadAgentFile);
});

const embedder = createFakeEmbedder();
const index = { model: embedder.model, dims: embedder.dims, chunks: [{ file: "books/a.md", text: "red apples" }, { file: "b.md", text: "blue sky" }].map((c) => ({ ...c, vector: wordVector(c.text) })) };
const filesOf = (pack) => new Map(pack.files.map((file) => [file.name, Buffer.from(file.bytes)]));

test("knowledge packs to chunks + vectors and comes back without re-embedding", async () => {
  const pack = packKnowledge(index, "# K");
  const files = filesOf(pack);
  assert.equal(files.get("knowledge/vectors.f32").length, 2 * embedder.dims * 4);
  const before = embedder.calls.passages;
  const back = await unpackKnowledge({ chunksText: files.get(pack.manifest.chunks).toString(), vectorBytes: files.get("knowledge/vectors.f32"), embedding: pack.manifest.embedding, embedder });
  assert.equal(back.reembedded, false);
  assert.equal(embedder.calls.passages, before);
  assert.deepEqual(back.chunks.map((c) => [c.source, c.text]), [["a.md", "red apples"], ["b.md", "blue sky"]]);
  assert.deepEqual(back.chunks[0].vector, index.chunks[0].vector);
});

test("vectors of the wrong size or another model are ignored and re-embedded", async () => {
  const pack = packKnowledge(index, "");
  const files = filesOf(pack);
  const chunksText = files.get(pack.manifest.chunks).toString();
  const cut = await unpackKnowledge({ chunksText, vectorBytes: files.get("knowledge/vectors.f32").subarray(4), embedding: pack.manifest.embedding, embedder });
  const other = await unpackKnowledge({ chunksText, vectorBytes: files.get("knowledge/vectors.f32"), embedding: { ...pack.manifest.embedding, model: "openai" }, embedder });
  assert.equal(cut.reembedded, true);
  assert.equal(other.reembedded, true);
  assert.deepEqual(cut.chunks[1].vector, wordVector("blue sky"));
});

test("a chunk source is a file name, never a path", () => {
  assert.equal(sourceName("/Users/me/books/a.pdf"), "a.pdf");
  assert.equal(sourceName("..\\..\\x.md"), "x.md");
  assert.equal(sourceName(".."), "knowledge");
});

test("skills get unique slug folders with frontmatter and come back unchanged", () => {
  const packed = packSkills([{ name: "Closing the Deal!", body: "# Closing the Deal!\n\nAsk twice.\n" }, { name: "closing the deal", body: "# closing the deal\n" }]);
  assert.deepEqual(packed.map((p) => p.folder), ["skills/closing-the-deal", "skills/closing-the-deal-2"]);
  assert.match(packed[0].file.bytes, /^---\nname: closing-the-deal\ndescription: "Ask twice."\nmetadata:\n  display-name: "Closing the Deal!"\n---\n# Closing/);
  assert.deepEqual(unpackSkill(packed[0].folder, packed[0].file.bytes), { name: "Closing the Deal!", body: "# Closing the Deal!\n\nAsk twice.\n" });
  const headless = packSkills([{ name: "Proof dough", body: "Rise twice." }])[0];
  assert.equal(unpackSkill(headless.folder, headless.file.bytes).name, "Proof dough", "a body without heading keeps its name");
  assert.equal(slugOf("Café crème"), "cafe-creme");
  assert.equal(unpackSkill("skills/x", "---\nname: x\n---\n"), null);
});
