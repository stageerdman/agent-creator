import { test, after } from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, mkdir, realpath, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createAgentStore } from "../agentStore.mjs";
import { createMaterial } from "../agentMaterial.mjs";
import { createFolderAccess } from "./folderAccess.mjs";

const root = await realpath(await mkdtemp(join(tmpdir(), "folder-access-test-")));
after(() => rm(root, { recursive: true, force: true }));
const HOME = "/Users/ada";

async function setup() {
  const store = createAgentStore({ home: await mkdtemp(join(root, "h-")) });
  const forgotten = [];
  const forget = async (_id, paths) => forgotten.push(...paths);
  const scans = [];
  const material = createMaterial({ store, memory: {}, forget });
  const counted = { ...material, scan: (...args) => { scans.push(args[1]); return material.scan(...args); } };
  let n = 0;
  const access = createFolderAccess({ store, material: counted, forget, home: HOME, newId: () => `c${++n}` });
  const { id } = await store.createAgent();
  return { store, access, id, scans, forgotten };
}

async function courses() {
  const folder = join(await mkdtemp(join(root, "pick-")), "Courses");
  await mkdir(join(folder, "week1"), { recursive: true });
  await writeFile(join(folder, "intro.md"), "hello");
  await writeFile(join(folder, "week1", "talk.mp4"), "vvv");
  await writeFile(join(folder, "week1", "blank.txt"), "");
  return folder;
}

const ask = (access, id, hint = "~/Courses") => access.askFromSketcher(id, { why: "your lessons", hint });

test("askFolder opens a card; nothing is scanned before a pick; the first card has the fine print", async () => {
  const { access, id, scans } = await setup();
  const { card } = await ask(access, id);
  assert.deepEqual(card, { id: "c1", kind: "folder", hint: "/Users/ada/Courses", hintLabel: "~/Courses", from: "sketcher", first: true, state: "asking" });
  const second = (await ask(access, id, "~/Other")).card;
  assert.equal(second.first, false);
  assert.equal((await access.view(id)).card.id, "c2", "a second card replaces the first");
  await assert.rejects(access.answer(id, "c1", { answer: "no" }), { kind: "bad-input" });
  assert.deepEqual(scans, []);
});

test("yes: the picked folder (not the hint) is granted and scanned; the receipt and the Sketcher's line agree", async () => {
  const { access, id, store } = await setup();
  const folder = await courses();
  const { card } = await ask(access, id, "~/Somewhere");
  const batches = [];
  const result = await access.answer(id, card.id, { answer: "yes", path: folder }, { onFiles: (files) => batches.push(files) });
  assert.equal(result.card.state, "granted");
  assert.equal(result.card.folder, folder);
  assert.equal(result.card.firstGrant, true);
  assert.deepEqual(result.card.receipt, { files: 3, media: 1, scans: 0, unreadable: 1 });
  assert.equal(batches.flat().length, 3);
  assert.deepEqual(result.grants, [{ folder, name: "Courses", grantedAt: result.grants[0].grantedAt, files: 3 }]);
  assert.equal((await store.loadAgent(id)).files.length, 3);
  const { notes } = await access.beforeTurn(id, "thanks");
  assert.deepEqual(notes, [`The user let you see the folder "Courses": 3 files came into the agent's DNA; 1 are audio or video and need a transcript; 1 can't be read. Use "list" to see them.`]);
  assert.deepEqual((await access.beforeTurn(id, "and?")).notes, [], "a note is handed over once");
});

test("yes inside a granted folder: already seen, no rescan", async () => {
  const { access, id, scans } = await setup();
  const folder = await courses();
  await access.answer(id, (await ask(access, id)).card.id, { answer: "yes", path: folder });
  const again = await access.answer(id, (await ask(access, id, "~/x")).card.id, { answer: "yes", path: join(folder, "week1") });
  assert.equal(again.card.state, "already");
  assert.equal(again.card.name, "Courses");
  assert.equal(scans.length, 1);
  assert.match((await ask(access, id, folder)).refused, /already sees "Courses"/);
});

test("yes with a folder that can't be opened: the card stays open, nothing granted", async () => {
  const { access, id } = await setup();
  const { card } = await ask(access, id);
  await assert.rejects(access.answer(id, card.id, { answer: "yes", path: join(root, "missing") }), { message: /Couldn't open that folder/ });
  const view = await access.view(id);
  assert.equal(view.card.state, "asking");
  assert.deepEqual(view.grants, []);
});

test("no: nothing read, the Sketcher hears it once, and may not ask for that folder until folders come up", async () => {
  const { access, id, scans } = await setup();
  const { card } = await ask(access, id);
  assert.equal((await access.answer(id, card.id, { answer: "no" })).card.state, "denied");
  assert.deepEqual(scans, []);
  assert.deepEqual((await access.view(id)).grants, []);
  assert.deepEqual((await access.beforeTurn(id, "ok")).notes, ["The user said not now to the folder card. Go on without it."]);
  assert.match((await ask(access, id)).refused, /said not now/);
  assert.ok((await ask(access, id, "~/Books")).card, "a different folder may be asked");
  await access.beforeTurn(id, "fine, about that folder...");
  assert.ok((await ask(access, id)).card, "the user brought folders up again");
});

test("a typed path opens a user card and never scans; the Sketcher's own ask is refused that turn", async () => {
  const { access, id, scans } = await setup();
  const { card } = await access.beforeTurn(id, "it's all in ~/Desktop/Tony.");
  assert.equal(card.hint, "/Users/ada/Desktop/Tony");
  assert.equal(card.from, "user");
  assert.match((await access.askFromSketcher(id, { hint: "~/Desktop/Tony" }, { typed: true })).refused, /already showed/);
  assert.equal((await access.beforeTurn(id, "no path here")).card, null);
  assert.deepEqual(scans, []);
});

test("take back: unlearned files leave, learned stay and are hidden from tools; Undo regrants and rescans", async () => {
  const { access, id, store, forgotten } = await setup();
  const folder = await courses();
  await access.answer(id, (await ask(access, id)).card.id, { answer: "yes", path: folder });
  const record = await store.loadAgent(id);
  const learnedFiles = record.files.map((file) => (file.path === "Courses/intro.md" ? { ...file, baked: ["rag"] } : file));
  await store.saveDraft(id, { files: learnedFiles });

  const back = await access.takeBack(id, folder);
  assert.deepEqual([back.learned, back.removed, back.grants], [1, 2, []]);
  assert.deepEqual(forgotten.sort(), ["Courses/week1/blank.txt", "Courses/week1/talk.mp4"]);
  const kept = (await store.loadAgent(id)).files;
  assert.deepEqual(kept.map((file) => file.path), ["Courses/intro.md"]);
  assert.deepEqual(await access.visibleFiles(id, [...kept, { path: "notes/a.md" }]), [{ path: "notes/a.md" }]);
  await assert.rejects(access.takeBack(id, folder), { kind: "not-found" });

  const undo = await access.regrant(id, folder);
  assert.equal(undo.receipt.files, 3);
  assert.equal((await access.visibleFiles(id, kept)).length, 1);
  await assert.rejects(access.regrant(id, join(root, "never")), { kind: "bad-input" });
});

test("grants survive a restart", async () => {
  const { access, id, store } = await setup();
  const folder = await courses();
  await access.answer(id, (await ask(access, id)).card.id, { answer: "yes", path: folder });
  const restarted = createFolderAccess({ store, material: {}, forget: async () => {}, home: HOME });
  assert.equal((await restarted.view(id)).grants[0].folder, folder);
});
