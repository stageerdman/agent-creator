// T1: the Sketcher asks for the agent's files with "list" in its draft block
// ({ in, types, minSize, maxSize, limit }, all optional) and the app answers
// with one row per file: path, size, text mark. Pure: the caller passes the
// files (dropped files and the files of granted folders). Removed and hidden
// files (any path part starting with ".") are never listed.

import { cleanSelector, isIn, selects } from "../intake/selector.mjs";

export const MAX_LIST_ROWS = 200;

// → { rows: [{ path, size, text }], more, total, refusals: [line] }.
export function listFiles(files = [], ask = {}) {
  const { selector, minSize, maxSize, limit } = cleanAsk(ask);
  if (!selector) return { rows: [], more: 0, total: 0, refusals: ["The list filter named no folder or type, so nothing was listed."] };
  const visible = files.filter((file) => !file.removed && !isHidden(file.path));
  const refusals = (selector.in ?? []).filter((place) => !visible.some((file) => isIn(file.path, place))).map(unknownPlace);
  const matched = visible.filter((file) => selects(file, selector) && fitsSize(file.size, minSize, maxSize));
  const rows = matched.slice(0, limit).map(({ path, size, text }) => ({ path, size: size ?? null, text: text ?? null }));
  return { rows, more: matched.length - rows.length, total: matched.length, refusals };
}

// The list's part of the next step's <turn_context>.
export function listMessage({ rows, more, total }) {
  const lines = rows.map((row) => `${row.path} · ${row.size ?? "?"} B · ${row.text ?? "no text yet"}`);
  if (more) lines.push(`${more} more; narrow it with "in", "types" or a size.`);
  if (!total) lines.push("No files match.");
  return [`<file_list total="${total}">`, ...lines, "</file_list>"].join("\n");
}

const unknownPlace = (place) => `Nothing at "${place || "/"}" among the dropped files or granted folders. Ask for it with askFolder.`;

const isHidden = (path) => path.split("/").some((part) => part.startsWith("."));

const fitsSize = (size, min, max) =>
  (min === undefined && max === undefined) || (size !== null && size !== undefined && size >= (min ?? 0) && size <= (max ?? Infinity));

function cleanAsk(ask) {
  const { in: places, types, minSize, maxSize, limit } = ask && typeof ask === "object" ? ask : {};
  return {
    selector: cleanSelector({ in: places, types }),
    minSize: sizeOf(minSize),
    maxSize: sizeOf(maxSize),
    limit: Number.isInteger(limit) && limit > 0 ? Math.min(limit, MAX_LIST_ROWS) : MAX_LIST_ROWS,
  };
}

const sizeOf = (value) => (Number.isFinite(value) && value >= 0 ? value : undefined);
