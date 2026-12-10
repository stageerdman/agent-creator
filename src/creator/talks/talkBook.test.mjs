import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtemp } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createAgentStore } from "../agentStore.mjs";
import { TalkNotFound } from "../errors.mjs";
import { createTalkBook, TALK_KEEP } from "./talkBook.mjs";

async function setup() {
  let tick = 0;
  const now = () => new Date(Date.UTC(2026, 10, 30, 0, 0, tick++));
  const store = createAgentStore({ home: await mkdtemp(join(tmpdir(), "talkbook-")), now });
  const { id } = await store.createAgent();
  return { store, id, book: createTalkBook({ store, now }) };
}

const said = (text) => [{ who: "you", text }, { who: "agent", text: `re: ${text}` }];

test("append: the first lines make an open talk titled from what you said", async () => {
  const { book, id } = await setup();
  const talk = await book.append(id, said("Should I take the job offer now?"));
  assert.equal(talk.title, "Should I take the job…");
  assert.equal(talk.count, 2);
  assert.deepEqual(await book.list(id), { open: talk.id, talks: [talk] });
  const lines = await book.openLines(id);
  assert.deepEqual(lines.map(({ who, text }) => ({ who, text })), said("Should I take the job offer now?"));
  assert.ok(lines.every((line) => line.at === lines[0].at && !Number.isNaN(Date.parse(line.at))), "each line is stamped `at`");
});

test("append keeps an `at` a line brings with it", async () => {
  const { book, id } = await setup();
  await book.append(id, [{ who: "you", text: "hi", at: "2026-01-01T00:00:00.000Z" }]);
  assert.equal((await book.openLines(id))[0].at, "2026-01-01T00:00:00.000Z");
});

test("start reuses an empty open talk; append to an older talk moves it up and opens it", async () => {
  const { book, id } = await setup();
  const first = await book.append(id, said("one"));
  const second = await book.start(id);
  assert.equal((await book.start(id)).id, second.id);
  await book.append(id, said("two"));
  await book.append(id, said("more"), { talkId: first.id });
  const { open, talks } = await book.list(id);
  assert.equal(open, first.id);
  assert.deepEqual(talks.map((t) => t.title), ["one", "two"]);
  assert.equal((await book.read(id, first.id)).lines.length, 4);
});

test("lines are capped per talk", async () => {
  const { book, id } = await setup();
  const many = Array.from({ length: TALK_KEEP + 10 }, (_, i) => ({ who: "you", text: `line ${i}` }));
  const talk = await book.append(id, many);
  assert.equal(talk.count, TALK_KEEP);
  assert.equal((await book.read(id, talk.id)).lines[0].text, "line 10");
});

test("rename keeps a given title; an empty one gives the automatic title back", async () => {
  const { book, id } = await setup();
  const talk = await book.append(id, said("plan my week"));
  assert.deepEqual(await book.rename(id, talk.id, "  Week  "), { ...talk, title: "Week", named: true });
  assert.equal((await book.append(id, said("x"))).title, "Week");
  const back = await book.rename(id, talk.id, "");
  assert.equal(back.title, "plan my week");
  assert.equal(back.named, false);
});

test("search finds by line or title, newest first", async () => {
  const { book, id } = await setup();
  const job = await book.append(id, said("the job offer"));
  await book.start(id);
  await book.append(id, said("moon trip"));
  await book.rename(id, job.id, "Career");
  const hits = await book.search(id, "OFFER");
  assert.deepEqual(hits.map((h) => [h.title, h.line]), [["Career", { who: "you", text: "the job offer" }]]);
  assert.equal((await book.search(id, "career"))[0].line, null);
  assert.deepEqual(await book.search(id, "nothing"), []);
});

test("remove: the open talk falls back to the newest left, then none", async () => {
  const { book, id } = await setup();
  const a = await book.append(id, said("a"));
  await book.start(id);
  const b = await book.append(id, said("b"));
  assert.deepEqual(await book.remove(id, b.id), { open: a.id });
  assert.deepEqual(await book.remove(id, a.id), { open: null });
  assert.deepEqual(await book.openLines(id), []);
  await assert.rejects(book.read(id, a.id), TalkNotFound);
});

test("an unknown or odd talk id is TalkNotFound", async () => {
  const { book, id } = await setup();
  await assert.rejects(book.read(id, "../agent"), TalkNotFound);
  await assert.rejects(book.append(id, said("x"), { talkId: "aaaaaaaaaaaa" }), TalkNotFound);
});

test("a record with the old single talk becomes one talk on first use", async () => {
  const { book, store, id } = await setup();
  await store.saveDraft(id, { talk: said("old times") });
  const { open, talks } = await book.list(id);
  assert.equal(talks.length, 1);
  assert.equal(open, talks[0].id);
  assert.equal(talks[0].title, "old times");
  assert.deepEqual(await book.openLines(id), said("old times"));
  assert.deepEqual((await store.loadAgent(id)).talk, []);
});

test("each summary carries the last line said; an empty talk has none", async () => {
  const { book, id } = await setup();
  assert.equal((await book.start(id)).last, null);
  const talk = await book.append(id, said("plan my week"));
  assert.deepEqual(talk.last, { who: "agent", text: "re: plan my week" });
  assert.deepEqual((await book.list(id)).talks[0].last, talk.last);
});

test("summaries saved before `last` get it from their lines, once", async () => {
  const { book, store, id } = await setup();
  const talk = await book.append(id, said("old"));
  const { last, ...older } = talk;
  await store.saveDraft(id, { talks: [older] });
  assert.deepEqual((await book.list(id)).talks[0].last, last);
  assert.deepEqual((await store.loadAgent(id)).talks[0].last, last, "kept, not worked out again");
});

test("open reopens a past talk without moving it; the next message carries it on", async () => {
  const { book, id } = await setup();
  const old = await book.append(id, said("one"));
  await book.start(id);
  const newer = await book.append(id, said("two"));
  const opened = await book.open(id, old.id);
  assert.deepEqual(opened, { ...old, lines: await book.openLines(id) });
  assert.deepEqual((await book.list(id)).talks.map((t) => t.id), [newer.id, old.id], "its place stays until something is said");
  assert.equal((await book.append(id, said("again"))).id, old.id);
  assert.equal((await book.list(id)).talks[0].id, old.id);
  await assert.rejects(book.open(id, "bbbbbbbbbbbb"), TalkNotFound);
});
