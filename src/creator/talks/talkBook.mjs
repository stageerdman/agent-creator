// The kept agent's talks (FULL-UX 4.1-4.3): many talks per agent, one open.
// The record keeps the index (`talks`: summaries, `openTalk`: an id); each
// talk's lines are a file next to it, `talks/<talkId>.json`, so the record
// stays small however long the talks get.
//
// Summary: { id, title, named, createdAt, updatedAt, count, last }. `named` =
// the user gave the title; else it follows the first thing they said. `last`
// = the last line said, { who, text } cut for the history list, or null.

import { randomBytes } from "node:crypto";
import { TalkNotFound } from "../errors.mjs";
import { autoTitle, cleanTitle, findIn, lastLineOf } from "./talkTitle.mjs";

export const TALK_KEEP = 200; // lines kept per talk
const TALK_ID = /^[0-9a-f]{12}$/;
const linesFile = (talkId) => `talks/${talkId}.json`;
const byNewest = (a, b) => b.updatedAt.localeCompare(a.updatedAt);

export function createTalkBook({ store, now = () => new Date() }) {
  const stamp = () => now().toISOString();

  function newTalk(lines = []) {
    const at = stamp();
    return { id: randomBytes(6).toString("hex"), title: autoTitle(lines), named: false, createdAt: at, updatedAt: at, count: lines.length, last: lastLineOf(lines) };
  }

  // Records from before the talk book have one `talk` array: it becomes the
  // first talk on first use, then the old field is emptied.
  async function migrate(id, legacy) {
    if (!legacy?.length) return { talks: [], openTalk: null };
    const talk = newTalk(legacy);
    await store.writeText(id, linesFile(talk.id), JSON.stringify(legacy));
    await store.saveDraft(id, { talks: [talk], openTalk: talk.id, talk: [] });
    return { talks: [talk], openTalk: talk.id };
  }

  // Summaries saved before `last` existed get it from their lines, once.
  async function withLast(id, talks, openTalk) {
    if (talks.every((talk) => talk.last !== undefined)) return talks;
    const filled = await Promise.all(talks.map(async (talk) => (talk.last !== undefined ? talk : { ...talk, last: lastLineOf(await linesOf(id, talk.id)) })));
    await saveIndex(id, filled, openTalk);
    return filled;
  }

  async function indexOf(id) {
    const record = await store.loadAgent(id);
    if (record.talks === undefined) return migrate(id, record.talk);
    const openTalk = record.openTalk ?? null;
    return { talks: await withLast(id, record.talks, openTalk), openTalk };
  }

  const saveIndex = (id, talks, openTalk) => store.saveDraft(id, { talks, openTalk });

  function summaryIn(talks, id, talkId) {
    const talk = TALK_ID.test(talkId ?? "") && talks.find((t) => t.id === talkId);
    if (!talk) throw new TalkNotFound(id, talkId);
    return talk;
  }

  async function linesOf(id, talkId) {
    const text = await store.readText(id, linesFile(talkId));
    return text ? JSON.parse(text) : [];
  }

  async function read(id, talkId) {
    const { talks } = await indexOf(id);
    return { ...summaryIn(talks, id, talkId), lines: await linesOf(id, talkId) };
  }

  // The talk whose lines change becomes the open one and moves up the list.
  async function put(id, talks, talk) {
    await saveIndex(id, [talk, ...talks.filter((t) => t.id !== talk.id)], talk.id);
    return talk;
  }

  // → { open, talks } newest first.
  async function list(id) {
    const { talks, openTalk } = await indexOf(id);
    return { open: openTalk, talks: [...talks].sort(byNewest) };
  }

  return {
    read,
    list,

    // Talks that match, newest first, each with its first matching `line`.
    async search(id, query) {
      const { talks } = await list(id);
      const hits = [];
      for (const talk of talks) {
        const hit = findIn(talk, await linesOf(id, talk.id), query);
        if (hit) hits.push({ ...talk, ...hit });
      }
      return hits;
    },

    // An empty open talk is reused, so "new talk" twice makes one.
    async start(id) {
      const { talks, openTalk } = await indexOf(id);
      const open = talks.find((t) => t.id === openTalk);
      if (open?.count === 0) return open;
      return put(id, talks, newTalk());
    },

    // Adds lines to `talkId` (default: the open talk, or a new one) → summary.
    // Each line is stamped `at` (ISO) unless it brings its own.
    async append(id, lines, { talkId } = {}) {
      const { talks, openTalk } = await indexOf(id);
      const chosen = talkId ?? openTalk;
      const talk = chosen ? summaryIn(talks, id, chosen) : newTalk();
      const at = stamp();
      const stamped = lines.map((line) => ({ at, ...line }));
      const kept = [...(chosen ? await linesOf(id, talk.id) : []), ...stamped].slice(-TALK_KEEP);
      await store.writeText(id, linesFile(talk.id), JSON.stringify(kept));
      return put(id, talks, { ...talk, title: talk.named ? talk.title : autoTitle(kept), count: kept.length, last: lastLineOf(kept), updatedAt: stamp() });
    },

    // Reopens a past talk: it becomes the open one, so the next message
    // without a talkId carries it on. Its date and place in the list stay
    // until something is said. → summary + { lines }.
    async open(id, talkId) {
      const { talks } = await indexOf(id);
      const talk = summaryIn(talks, id, talkId);
      await saveIndex(id, talks, talkId);
      return { ...talk, lines: await linesOf(id, talkId) };
    },

    // "" gives the automatic title back.
    async rename(id, talkId, title) {
      const { talks, openTalk } = await indexOf(id);
      const talk = summaryIn(talks, id, talkId);
      const clean = cleanTitle(title);
      const named = clean ? { title: clean, named: true } : { title: autoTitle(await linesOf(id, talkId)), named: false };
      const renamed = { ...talk, ...named };
      await saveIndex(id, talks.map((t) => (t.id === talkId ? renamed : t)), openTalk);
      return renamed;
    },

    // The open talk falls back to the newest one left, or none.
    async remove(id, talkId) {
      const { talks, openTalk } = await indexOf(id);
      summaryIn(talks, id, talkId);
      const left = talks.filter((t) => t.id !== talkId);
      const open = openTalk === talkId ? ([...left].sort(byNewest)[0]?.id ?? null) : openTalk;
      await store.deleteText(id, linesFile(talkId));
      await saveIndex(id, left, open);
      return { open };
    },

    // The open talk's lines, [] when there is none.
    async openLines(id) {
      const { openTalk } = await indexOf(id);
      return openTalk ? linesOf(id, openTalk) : [];
    },
  };
}
