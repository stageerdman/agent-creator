// Folder paths as the user and the Sketcher write them ("~/Courses",
// "/Users/ada/Desktop/Tony") and the checks the grants make on them. Pure.

import { homedir } from "node:os";

// "~" and "~/x" start at `home`; anything else is kept as given.
export function expandHome(path, home = homedir()) {
  if (path === "~") return home;
  return path.startsWith("~/") ? `${home}${path.slice(1)}` : path;
}

// One spelling per folder: home expanded, no trailing "/" (except "/" itself).
export function folderKey(path, home = homedir()) {
  if (typeof path !== "string" || !path.trim()) return "";
  const full = expandHome(path.trim(), home);
  return full.length > 1 ? full.replace(/\/+$/, "") : full;
}

// True when `path` is `folder` itself or anything under it.
export function isInside(path, folder) {
  if (!path || !folder) return false;
  return path === folder || path.startsWith(folder.endsWith("/") ? folder : `${folder}/`);
}

// A quoted path may hold spaces; a bare one ends at the first space.
const QUOTED = /["'`“‘]((?:~|\/Users\/|\/Volumes\/)[^"'`”’\n]*)["'`”’]/;
const BARE = /(?:^|[\s(])((?:~(?=[\s/]|$)|\/Users\/|\/Volumes\/)\S*)/;
const TRAILING = /[.,;:!?)\]}"'”’]+$/;

// The first folder path typed in a chat message, expanded; "" when none.
export function typedFolder(message, home = homedir()) {
  if (typeof message !== "string") return "";
  const found = message.match(QUOTED)?.[1] ?? message.match(BARE)?.[1];
  return found ? folderKey(found.replace(TRAILING, ""), home) : "";
}

// The user brought folders up again: a typed path or the word itself.
export const mentionsFolders = (message, home = homedir()) =>
  Boolean(typedFolder(message, home)) || /\b(folders?|directory|directories)\b/i.test(String(message));
