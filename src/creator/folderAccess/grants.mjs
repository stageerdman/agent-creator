// The grant book: the folders the user let an agent see, and the ones they
// took back. Pure functions over the book; folderAccess.mjs keeps it on disk
// (`<agent>/grants.json`), so grants survive a restart.
//
// Book: { grants: [{ folder, grantedAt, how: "picked" | "undo" }],
//         takenBack: [{ folder, takenAt }] }. Folders are real absolute paths.

import { isInside } from "./paths.mjs";

export const emptyBook = () => ({ grants: [], takenBack: [] });

// The grant that already covers `path` (the folder itself or one above it), or null.
export const covering = (book, path) => book.grants.find((grant) => isInside(path, grant.folder)) ?? null;

// → { book, grant, already }. A folder inside a granted one adds nothing.
export function addGrant(book, folder, { at, how = "picked" }) {
  const already = covering(book, folder);
  if (already) return { book, grant: already, already: true };
  const grant = { folder, grantedAt: at, how };
  // A grant above older ones takes their place: one row per seen tree.
  const grants = [...book.grants.filter((old) => !isInside(old.folder, folder)), grant];
  const takenBack = book.takenBack.filter((old) => !isInside(old.folder, folder));
  return { book: { grants, takenBack }, grant, already: false };
}

// → the book without the grant, the folder kept as taken back. Unknown → null.
export function takeBack(book, folder, { at }) {
  if (!book.grants.some((grant) => grant.folder === folder)) return null;
  return {
    grants: book.grants.filter((grant) => grant.folder !== folder),
    takenBack: [...book.takenBack.filter((old) => old.folder !== folder), { folder, takenAt: at }],
  };
}

export const wasTakenBack = (book, folder) => book.takenBack.some((old) => old.folder === folder);

// A file whose original lies in a taken-back folder no grant covers again:
// lists and reads leave it out.
export const isBlocked = (book, source) =>
  Boolean(source) && book.takenBack.some((old) => isInside(source, old.folder)) && !covering(book, source);
