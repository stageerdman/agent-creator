import { test, after } from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, readFile, rm, stat } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createAgentStore } from "../agentStore.mjs";
import { createAgents } from "../agents.mjs";
import { createSourceMemory } from "./memory.mjs";

const home = await mkdtemp(join(tmpdir(), "agent-creator-memory-"));
after(() => rm(home, { recursive: true, force: true }));

const store = createAgentStore({ home });
const copyOnDisk = (id, path) => join(home, "agents", id, "sources", `${path}.txt`);
const exists = (file) => stat(file).then(() => true, () => false);

// Originals by absolute path; reading one counts, so a test sees retries.
function fakeDisk(entries) {
  const files = new Map(Object.entries(entries).map(([path, text]) => [path, Buffer.from(text)]));
  const reads = [];
  const readOriginal = async (path) => {
    reads.push(path);
    return files.get(path) ?? Promise.reject(Object.assign(new Error("ENOENT"), { code: "ENOENT" }));
  };
  return { files, reads, readOriginal };
}

test("used files get a copy and a mark; unused, missing and binary ones say why", async () => {
  const { id } = await store.createAgent();
  const disk = fakeDisk({ "/d/a.md": "alpha", "/d/b.bin": "x\0y" });
  const agents = createAgents({ store, engine: {}, readOriginal: disk.readOriginal });
  await agents.addFiles(id, [{ path: "unused.md", source: "/d/a.md" }]);
  await agents.assign(id, "knowledge", [
    { path: "docs/a.md", source: "/d/a.md" }, { path: "b.bin", source: "/d/b.bin" }, { path: "moved.md", source: "/d/moved.md" },
  ]);
  assert.deepEqual(disk.reads, [], "assigning reads nothing");
  await agents.runBuild(id, {});
  const marks = (await store.loadAgent(id)).files.filter((file) => file.feeds.length).map((file) => [file.path, file.text ?? null]);
  assert.deepEqual(marks, [["docs/a.md", "ok"], ["b.bin", "binary"], ["moved.md", null]]);
  assert.equal(await store.readText(id, "sources/docs/a.md.txt"), "alpha");
  assert.ok(!(await exists(copyOnDisk(id, "unused.md"))), "a file no feed uses is not copied");

  disk.reads.length = 0;
  disk.files.set("/d/moved.md", Buffer.from("back"));
  await agents.runBuild(id, {});
  assert.ok(disk.reads.includes("/d/moved.md"), "the file without a copy is tried again");
  assert.ok(!disk.reads.includes("/d/a.md"), "a file with a good copy is not read again");
});

test("a gone file's copy goes at once; a removed one's at the rebuild", async () => {
  const { id } = await store.createAgent();
  const disk = fakeDisk({ "/d/x.md": "x", "/d/y.md": "y" });
  const agents = createAgents({ store, engine: {}, readOriginal: disk.readOriginal });
  await agents.assign(id, "knowledge", [{ path: "x.md", source: "/d/x.md" }, { path: "y.md", source: "/d/y.md" }]);
  await agents.putSource(id, "x.md", Buffer.from("x"));
  await agents.putSource(id, "y.md", Buffer.from("y"));
  await agents.markProcessed(id, "knowledge", ["y.md"]);

  assert.equal((await agents.removeFile(id, "x.md")).state, "gone");
  assert.ok(!(await exists(copyOnDisk(id, "x.md"))));
  assert.equal((await agents.removeFile(id, "y.md")).state, "removed");
  assert.ok(await exists(copyOnDisk(id, "y.md")), "still baked in, so still kept");
  await agents.rebuilt(id);
  assert.ok(!(await exists(copyOnDisk(id, "y.md"))));
});

test("putSource keeps uploaded content for a listed file, and refuses an unknown one", async () => {
  const { id } = await store.createAgent();
  const agents = createAgents({ store, engine: {} });
  await agents.addFiles(id, [{ path: "page/drop.md", size: 4 }]);
  assert.deepEqual(await agents.putSource(id, "./page/drop.md", Buffer.from("drop")), { path: "page/drop.md", text: "ok" });
  assert.equal(await store.readText(id, "sources/page/drop.md.txt"), "drop");
  assert.equal((await agents.get(id)).files[0].text, "ok");
  await assert.rejects(agents.putSource(id, "nope.md", Buffer.from("x")), { kind: "not-found" });
});

test("a changed original that gives no text keeps the old copy with a quiet note, until a readable version comes (G18)", async () => {
  const { id } = await store.createAgent();
  const disk = fakeDisk({ "/d/a.md": "alpha" });
  const memory = createSourceMemory({ store, readOriginal: disk.readOriginal });
  await store.saveDraft(id, { files: [{ path: "a.md", source: "/d/a.md", feeds: ["rag"] }] });
  const fileOf = async () => (await store.loadAgent(id)).files[0];
  await memory.copyOriginal(id, await fileOf(), { seen: "1" });
  await store.saveDraft(id, { files: [{ ...(await fileOf()), embed: "done" }] });

  disk.files.set("/d/a.md", Buffer.from("x\0y"));
  assert.equal(await memory.copyOriginal(id, await fileOf(), { seen: "2" }), "ok");
  assert.equal(await memory.readCopy(id, "a.md"), "alpha");
  const held = await fileOf();
  assert.deepEqual([held.text, held.stale, held.seen, held.embed], ["ok", "binary", "2", "done"], "old text, still embedded, no new read");

  await memory.saveOutcome(id, "a.md", { mark: "transcribe-failed", seen: "3" });
  assert.equal((await fileOf()).stale, "transcribe-failed", "the transcriber's failures hold the old copy too");

  disk.files.set("/d/a.md", Buffer.from("beta"));
  assert.equal(await memory.copyOriginal(id, await fileOf(), { seen: "4" }), "ok");
  assert.equal(await memory.readCopy(id, "a.md"), "beta");
  assert.equal((await fileOf()).stale, undefined);
});

test("uploaded audio keeps its bytes as the original for the run; forgetting the file removes them", async () => {
  const { id } = await store.createAgent();
  const memory = createSourceMemory({ store });
  await store.saveDraft(id, { files: [{ path: "talk.mp3", feeds: ["rag"] }] });
  assert.deepEqual(await memory.putSource(id, "talk.mp3", Buffer.from("ID3 bytes")), { path: "talk.mp3", text: "media" });
  const original = join(home, "agents", id, "originals", "talk.mp3");
  assert.equal((await store.loadAgent(id)).files[0].source, original);
  assert.equal(await readFile(original, "utf8"), "ID3 bytes");
  await memory.forgetCopies(id, ["talk.mp3"]);
  assert.ok(!(await exists(original)));
});
