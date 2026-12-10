import { test, after } from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createAgentStore } from "../agentStore.mjs";
import { BadAgentFile, BadInput } from "../errors.mjs";
import { createFakeEmbedder } from "../knowledge/fakeEmbedder.mjs";
import { createKnowledgeBase } from "../knowledge/knowledgeBase.mjs";
import { createSourceMemory, sourceCopyOf } from "../sourceText/memory.mjs";
import { isBuilt } from "../workflows/gate.mjs";
import { createFace, FACE_FILE } from "../face/face.mjs";
import { fakeJpeg } from "../face/fakeJpeg.mjs";
import { createExporter } from "./exportAgent.mjs";
import { fileIdOf } from "./fileId.mjs";
import { createImporter } from "./importAgent.mjs";
import { writeZip } from "./zipWrite.mjs";

let tick = Date.parse("2026-12-10T10:00:00Z");
const now = () => new Date((tick += 1000));
const BREAD = "notes/bread.md";
const PHOTO = fakeJpeg({ exif: false });

// A fresh app home: its own store, embedder and the use cases on top.
async function appWith(embedder = createFakeEmbedder()) {
  const home = await mkdtemp(join(tmpdir(), "agent-creator-agentfile-"));
  after(() => rm(home, { recursive: true, force: true }));
  const store = createAgentStore({ home, now });
  const knowledge = createKnowledgeBase({ store, memory: createSourceMemory({ store }), embedder });
  return { store, knowledge, embedder, ...createExporter({ store }), ...createImporter({ store, embedder, now }) };
}

// An agent with instructions, a face, one skill and searchable knowledge.
async function seedAgent({ store, knowledge }, name = "Ada") {
  const { id } = await store.createAgent();
  const draft = { name, persona: "", instructions: "", description: "Bakes bread.", status: "draft" };
  await store.saveDraft(id, { draft, skills: [{ id: "s1", name: "Proof dough" }], files: [{ path: BREAD, size: 1, feeds: ["rag"], text: "ok" }] });
  await store.writeText(id, "system-prompt.md", "You are Ada, a patient baker.");
  await store.writeText(id, "skills/s1/SKILL.md", "Let the dough rise twice.");
  await store.writeText(id, sourceCopyOf(BREAD), "Sourdough needs a starter fed with flour and water every day.");
  await createFace({ store }).setPhoto(id, PHOTO);
  await knowledge.embedFiles(id);
  return store.loadAgent(id);
}

const skillsOf = async (store, record) =>
  Promise.all(record.skills.map(async (skill) => ({ name: skill.name, body: (await store.readText(record.id, `skills/${skill.id}/SKILL.md`)).trim() })));

test("an exported agent imports into another app whole, searchable and built", async () => {
  const from = await appWith();
  const original = await seedAgent(from);
  const { fileName, bytes } = await from.exportAgent(original.id);
  assert.equal(fileName, "ada.agent");

  const to = await appWith();
  const result = await to.importAgent(bytes);
  assert.equal(result.reembedded, false, "same model: the cached vectors are used");
  assert.deepEqual(result.skippedSkills, []);
  const copy = await to.store.loadAgent(result.agent.id);
  assert.equal(copy.draft.name, "Ada");
  assert.equal(await to.store.readText(copy.id, "system-prompt.md"), "You are Ada, a patient baker.");
  assert.deepEqual(await skillsOf(to.store, copy), [{ name: "Proof dough", body: "Let the dough rise twice." }]);
  assert.equal(copy.look.seed, original.look.seed);
  assert.equal(fileIdOf(copy), fileIdOf(original));
  assert.equal(copy.face.v, original.face.v, "the same photo");
  assert.deepEqual(await to.store.readBytes(copy.id, FACE_FILE), PHOTO);
  assert.ok(isBuilt(copy.id, copy), "talks at once, no rebuild");
  const [best] = await to.knowledge.retrieve(copy.id, "how often is the starter fed");
  assert.match(best.text, /Sourdough/);
});

test("an app with another embedding model re-embeds the chunks", async () => {
  const from = await appWith();
  const { bytes } = await from.exportAgent((await seedAgent(from)).id);
  const to = await appWith({ ...createFakeEmbedder(), model: "other-model" });
  const result = await to.importAgent(bytes);
  assert.equal(result.reembedded, true);
  const [best] = await to.knowledge.retrieve(result.agent.id, "starter fed with flour");
  assert.match(best.text, /Sourdough/);
});

test("a name clash comes back as a question; keep-both adds a renamed copy", async () => {
  const app = await appWith();
  const original = await seedAgent(app);
  const { bytes } = await app.exportAgent(original.id);

  assert.deepEqual(await app.importAgent(bytes), { clash: { name: "Ada", existingId: original.id } });
  assert.equal((await app.store.listAgents()).length, 1, "nothing written on a clash");

  const { agent } = await app.importAgent(bytes, { clash: "keep-both" });
  const copy = await app.store.loadAgent(agent.id);
  assert.equal(copy.draft.name, "Ada (2)");
  assert.notEqual(fileIdOf(copy), fileIdOf(original), "a kept copy is its own agent");
  await assert.rejects(app.importAgent(bytes, { clash: "replace" }), BadInput);
});

test("a broken file is refused and leaves no agent behind", async () => {
  const app = await appWith();
  const manifest = JSON.stringify({ spec: "1.0", name: "Evil" });
  const broken = [
    Buffer.from("not a zip at all"),
    writeZip([{ name: "agent.json", bytes: manifest }, { name: "../escape.txt", bytes: "x" }]),
    writeZip([{ name: "instructions.md", bytes: "no manifest" }]),
  ];
  for (const bytes of broken) await assert.rejects(app.importAgent(bytes), BadAgentFile);
  assert.deepEqual(await app.store.listAgents(), []);
});
