// The agent's own copy of every file it uses: plain text kept at
// `sources/<path>.txt` in its folder, so nothing depends on the original
// staying where it was. Each file records how its copy went in `text`:
// "ok" or a reason from marks.mjs (a doubtful one keeps its copy).

import { readFile } from "node:fs/promises";
import { BadInput, CantExtract, NotFound } from "../errors.mjs";
import { markFiles } from "../fileMarks.mjs";
import { normalPath } from "../files.mjs";
import { createLogger } from "../../log/logger.mjs";
import { extractText } from "./extract.mjs";
import { PENDING } from "./marks.mjs";

const log = createLogger("sourceMemory");

export const sourceCopyOf = (path) => `sources/${path}.txt`;
const originalOf = (path) => `originals/${path}`;

// Marks whose text only a run can make, from the original's bytes.
const NEEDS_ORIGINAL = new Set([PENDING, "scanned-pdf", "partly-scanned"]);

// A copy the user writes must say something; an empty one is a take-out.
export function requireCopyText(text) {
  if (typeof text !== "string" || !text.trim()) throw new BadInput("`text` must be non-empty: take the source out instead.");
  return text;
}

const isUsed = (file) => !file.removed && file.feeds.length > 0;
const needsCopy = (file) => isUsed(file) && !file.text && file.source;

// What reading a file gave: { text?, mark }. `mark` is "ok", a doubtful
// reason (text kept) or a failed one (no text). Only CantExtract becomes a mark.
export async function outcomeOf(name, bytes) {
  try {
    const { text, verdict } = await extractText(name, bytes);
    return { text, mark: verdict };
  } catch (error) {
    if (!(error instanceof CantExtract)) throw error;
    return { mark: error.reason };
  }
}

// A new copy makes the old embedding stale and the old gate decision moot
// (workflows/gate.mjs), so `embed`, `decision` and `kept` go with it, and
// so does the old copy's note that only its first sound track was read.
const freshMark = (text, seen) =>
  ({ text, embed: undefined, decision: undefined, kept: undefined, firstTrackOf: undefined, ...(seen ? { seen } : {}) });

// `readOriginal(absolutePath)` → bytes; passed in so tests need no real files.
export function createSourceMemory({ store, readOriginal = readFile }) {
  // Writes the copy (or drops a stale one when there is none). → the mark.
  async function keepOutcome(id, path, { text, mark }) {
    if (text === undefined) await store.deleteText(id, sourceCopyOf(path));
    else await store.writeText(id, sourceCopyOf(path), text);
    return mark;
  }

  const keepText = async (id, path, bytes) => keepOutcome(id, path, await outcomeOf(path, bytes));

  const saveMarks = (id, marks) =>
    markFiles(store, id, new Map([...marks].map(([path, text]) => [path, freshMark(text)])));

  // → the file's `source` after a put: the kept original when the run still
  // needs the bytes; otherwise its old source, minus one we kept earlier.
  async function keepOrDropOriginal(id, path, mark, bytes) {
    if (NEEDS_ORIGINAL.has(mark)) return store.keepOriginal(id, originalOf(path), bytes);
    const { source } = (await store.loadAgent(id)).files.find((file) => file.path === path);
    if (!source || source !== (await store.pathIn(id, originalOf(path)))) return source;
    await store.deleteText(id, originalOf(path));
    return undefined;
  }

  async function knownPath(id, path) {
    const clean = normalPath(path);
    const record = await store.loadAgent(id);
    if (!(record.files ?? []).some((file) => file.path === clean)) throw new NotFound(`No file "${clean}" in this agent.`);
    return clean;
  }

  async function readBytes(id, file, traceId) {
    try {
      return await readOriginal(file.source);
    } catch (error) {
      log.warn("copySources", "original not readable, will retry", { id, path: file.path, error, traceId });
      return null;
    }
  }

  // An original that can't be read now (moved, no access) gets no mark,
  // so the next change tries again.
  async function copyOne(id, file, traceId) {
    const bytes = await readBytes(id, file, traceId);
    return bytes && keepText(id, file.path, bytes);
  }

  // A run's read of a new version (G18): one that gives no text must not
  // cost the text the agent already has. The old copy, its mark and its
  // embedding stay; `stale` says why the new version wasn't taken. → the mark.
  async function settle(id, path, { text, mark, firstTrackOf }, seen) {
    const old = await store.readText(id, sourceCopyOf(path));
    if (text === undefined && old) {
      const files = await markFiles(store, id, new Map([[path, { stale: mark, seen }]]));
      return files.find((file) => file.path === path)?.text;
    }
    await keepOutcome(id, path, { text, mark });
    await markFiles(store, id, new Map([[path, { ...freshMark(mark, seen), stale: undefined, ...(firstTrackOf && { firstTrackOf }) }]]));
    return mark;
  }

  return {
    // Copies every used file that has an original on disk and no copy yet. → files.
    async copySources(id, { traceId } = {}) {
      const record = await store.loadAgent(id);
      const marks = new Map();
      for (const file of (record.files ?? []).filter(needsCopy)) {
        const mark = await copyOne(id, file, traceId);
        if (mark) marks.set(file.path, mark);
      }
      return saveMarks(id, marks);
    },

    // Content the page hands over for a file already in the list. Bytes only
    // a run can read (audio, scans) are kept as the file's original, so the
    // run has something to transcribe or show Claude. → { path, text }.
    async putSource(id, path, bytes) {
      const clean = await knownPath(id, path);
      const text = await keepText(id, clean, bytes);
      const source = await keepOrDropOriginal(id, clean, text, bytes);
      await markFiles(store, id, new Map([[clean, { ...freshMark(text), source }]]));
      return { path: clean, text };
    },

    // The user's own wording replaces the extracted copy. → { path, files }.
    async editCopy(id, path, text) {
      requireCopyText(text);
      const clean = await knownPath(id, path);
      await store.writeText(id, sourceCopyOf(clean), text);
      return { path: clean, files: await saveMarks(id, new Map([[clean, "ok"]])) };
    },

    // A workflow's own read of one file (workflows/run.mjs): `seen` is the
    // original's size:mtime, so a later change is noticed. → the mark, or
    // null when the original can't be read now.
    async copyOriginal(id, file, { seen, traceId } = {}) {
      const bytes = await readBytes(id, file, traceId);
      return bytes && settle(id, file.path, await outcomeOf(file.path, bytes), seen);
    },

    // A transform made elsewhere (the transcriber): { text?, mark, seen?,
    // firstTrackOf? }. → the mark.
    saveOutcome: (id, path, { seen, ...outcome }) => settle(id, path, outcome, seen),

    readCopy: (id, path) => store.readText(id, sourceCopyOf(path)),

    async forgetCopies(id, paths) {
      for (const path of paths) {
        await store.deleteText(id, sourceCopyOf(path));
        await store.deleteText(id, originalOf(path));
      }
    },
  };
}
