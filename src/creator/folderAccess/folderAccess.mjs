// T2 Browse Folder: the use cases around folder access. The Sketcher (or a
// path the user typed) opens an ask card; nothing is read until the user
// picks a folder, and the picked folder (never the hint) is the grant. A
// grant is scanned into the DNA like a dropped folder. Take back stops new
// lists and reads at once; files already learned stay.
//
// Kept per agent next to its record: grants.json (grants.mjs) and
// folder-card.json (cards.mjs). Rules live in those pure modules.

import { randomBytes } from "node:crypto";
import { realpath as fsRealpath, stat as fsStat } from "node:fs/promises";
import { basename, isAbsolute } from "node:path";
import { homedir } from "node:os";
import { addGrant, covering, emptyBook, isBlocked, takeBack, wasTakenBack } from "./grants.mjs";
import { addNote, closeCard, deny, emptyCards, isOpen, openCard } from "./cards.mjs";
import { folderKey, isInside, mentionsFolders, typedFolder } from "./paths.mjs";
import { receiptNote, receiptOf } from "./receipt.mjs";
import { changeFiles } from "../fileList.mjs";
import { BadInput, NotFound } from "../errors.mjs";
import { createLogger } from "../../log/logger.mjs";

const log = createLogger("folderAccess");
const GRANTS = "grants.json";
const CARDS = "folder-card.json";
const NOT_NOW = "The user said not now to the folder card. Go on without it.";

// `material.scan` walks a folder into the DNA; `forget(id, paths)` drops a
// file's copy and chunks. `realpath`/`stat` are the disk, passed in for tests.
export function createFolderAccess({
  store, material, forget, home = homedir(), now = () => new Date(), newId = () => randomBytes(4).toString("hex"),
  realpath = fsRealpath, stat = fsStat,
}) {
  const readJson = async (id, rel, empty) => ({ ...empty(), ...JSON.parse((await store.readText(id, rel)) || "{}") });
  const loadBook = (id) => readJson(id, GRANTS, emptyBook);
  const saveBook = (id, book) => store.writeText(id, GRANTS, JSON.stringify(book, null, 2));
  const loadCards = (id) => readJson(id, CARDS, emptyCards);
  const saveCards = (id, cards) => store.writeText(id, CARDS, JSON.stringify(cards, null, 2));
  const stamp = () => now().toISOString();

  async function grantsOf(id, book) {
    const { files = [] } = await store.loadAgent(id);
    return grantRows(book ?? (await loadBook(id)), files);
  }

  // Scans a newly granted folder into the DNA. → { counts, added, dna }.
  async function scanGrant(id, folder, { onFiles, signal, traceId }) {
    const scanned = await material.scan(id, [folder], { onFiles, signal });
    const { files = [] } = await store.loadAgent(id);
    const counts = receiptOf(files, folder);
    log.info("scanGrant", "granted folder scanned", { traceId, id, folder, ...counts, skipped: scanned.skipped.length });
    return { counts, added: scanned.added, dna: scanned.dna };
  }

  // The picked path as a real folder on disk, or the card's error line.
  async function realFolder(path) {
    if (typeof path !== "string" || !isAbsolute(folderKey(path, home))) throw new BadInput("Couldn't open that folder. Try Browse Folder again.");
    try {
      const real = await realpath(folderKey(path, home));
      if ((await stat(real)).isDirectory()) return real;
    } catch (error) {
      log.warn("realFolder", "picked folder can't be opened", { path, error });
    }
    throw new BadInput("Couldn't open that folder. Try Browse Folder again.");
  }

  async function grantPicked(id, cards, path, options) {
    const folder = await realFolder(path);
    const book = await loadBook(id);
    const seen = covering(book, folder);
    if (seen) {
      const closed = addNote(closeCard(cards, { state: "already", folder: seen.folder, name: basename(seen.folder) }),
        `The user picked "${basename(folder)}", which the agent already sees. Use "list" to see its files.`);
      await saveCards(id, closed);
      return { card: closed.card, grants: await grantsOf(id, book), added: [] };
    }
    const firstGrant = !book.grants.length && !book.takenBack.length;
    const granted = addGrant(book, folder, { at: stamp() }).book;
    await saveBook(id, granted);
    const { counts, added, dna } = await scanGrant(id, folder, options);
    const name = basename(folder);
    const closed = addNote(closeCard(cards, { state: "granted", folder, name, firstGrant, receipt: counts }), receiptNote(name, counts));
    await saveCards(id, closed);
    return { card: closed.card, grants: await grantsOf(id, granted), added, dna };
  }

  return {
    // Before each chat turn. A typed folder path opens a card with it as the
    // hint (never a scan); talk of folders lifts earlier no's. The notes the
    // app left for the Sketcher are handed over once.
    // → { card: new card | null, notes: [line] }.
    async beforeTurn(id, message, { traceId } = {}) {
      const saved = await loadCards(id);
      const liftNo = saved.denied.length > 0 && mentionsFolders(message, home);
      let cards = { ...saved, notes: [], denied: liftNo ? [] : saved.denied };
      let card = null;
      const typed = typedFolder(message, home);
      if (typed) {
        ({ cards, card } = openCard(cards, { id: newId(), hint: typed, from: "user", home }));
        log.info("beforeTurn", "typed folder path opens a card", { traceId, id, hint: typed });
      }
      if (card || liftNo || saved.notes.length) await saveCards(id, cards);
      return { card, notes: saved.notes };
    },

    // The Sketcher's "askFolder" ({ why, hint }). `typed`: the app already
    // opened a card this turn. → { card } or { refused: one line for the Sketcher }.
    async askFromSketcher(id, request, { typed = false, traceId } = {}) {
      if (typed) return { refused: "The app already showed the user a folder card for the path they typed. Don't ask again this turn." };
      const hint = folderKey(request?.hint, home);
      const cards = await loadCards(id);
      if (cards.denied.includes(hint)) return { refused: "The user said not now to that folder. Don't ask again unless they bring folders up." };
      const seen = hint && covering(await loadBook(id), hint);
      if (seen) return { refused: `The agent already sees "${basename(seen.folder)}". Use "list" for its files.` };
      const opened = openCard(cards, { id: newId(), hint, from: "sketcher", home });
      await saveCards(id, opened.cards);
      log.info("askFromSketcher", "folder card opened", { traceId, id, hint });
      return { card: opened.card };
    },

    // The card's answer: { answer: "yes", path } (the folder picked in
    // Finder) or { answer: "no" } (Not now, or Finder cancelled).
    // `onFiles` gets the scan's batches. → { card, grants, added, dna? }.
    async answer(id, cardId, reply, options = {}) {
      const cards = await loadCards(id);
      if (!isOpen(cards, cardId)) throw new BadInput("That folder question is closed.");
      if (reply?.answer === "yes") return grantPicked(id, cards, reply.path, options);
      if (reply?.answer !== "no") throw new BadInput('`answer` must be "yes" with a path, or "no".');
      const closed = addNote(deny(closeCard(cards, { state: "denied" }), cards.card.hint), NOT_NOW);
      await saveCards(id, closed);
      return { card: closed.card, grants: await grantsOf(id), added: [] };
    },

    // Folders → Take back. Files not learned yet leave the DNA; learned ones
    // stay. → { folder, learned, removed, grants, dna }.
    async takeBack(id, path, { traceId } = {}) {
      const folder = folderKey(path, home);
      const book = takeBack(await loadBook(id), folder, { at: stamp() });
      if (!book) throw new NotFound(`No folder access to take back at ${folder}.`);
      await saveBook(id, book);
      const { removed, learned, dna } = await changeFiles(store, id, (files) => dropUnlearned(files, folder));
      await forget(id, removed);
      log.info("takeBack", "folder access taken back", { traceId, id, folder, removed: removed.length, learned });
      return { folder, learned, removed: removed.length, grants: await grantsOf(id, book), dna };
    },

    // Undo of a take back: only a folder taken back, by the user's own hand.
    // Rescans it. → { folder, receipt, grants, added, dna }.
    async regrant(id, path, options = {}) {
      const folder = folderKey(path, home);
      const book = await loadBook(id);
      if (!wasTakenBack(book, folder)) throw new BadInput(`${folder} was not taken back.`);
      const granted = addGrant(book, folder, { at: stamp(), how: "undo" }).book;
      await saveBook(id, granted);
      const { counts, added, dna } = await scanGrant(id, folder, options);
      return { folder, receipt: counts, grants: await grantsOf(id, granted), added, dna };
    },

    // The files the Sketcher's tools may see: none from a taken-back folder.
    async visibleFiles(id, files = []) {
      const book = await loadBook(id);
      return book.takenBack.length ? files.filter((file) => !isBlocked(book, file.source)) : files;
    },

    // For the agent's page: the open or last card, and the Folders rows.
    async view(id, files = []) {
      const [cards, book] = await Promise.all([loadCards(id), loadBook(id)]);
      return { card: cards.card, grants: grantRows(book, files) };
    },
  };
}

// Folder rows: last part of the path, two parts when names would clash.
export function grantRows(book, files) {
  const names = book.grants.map((grant) => basename(grant.folder));
  return book.grants.map((grant, i) => ({
    folder: grant.folder,
    name: names.filter((name) => name === names[i]).length > 1 ? grant.folder.split("/").slice(-2).join("/") : names[i],
    grantedAt: grant.grantedAt,
    files: files.filter((file) => !file.removed && isInside(file.source, grant.folder)).length,
  }));
}

// The folder's files not learned yet (no build baked them in) leave the list.
function dropUnlearned(files, folder) {
  const inFolder = files.filter((file) => isInside(file.source, folder));
  const removed = inFolder.filter((file) => !(file.baked ?? []).length).map((file) => file.path);
  const kept = removed.length ? files.filter((file) => !removed.includes(file.path)) : files;
  return { files: kept, removed, learned: inFolder.length - removed.length };
}
