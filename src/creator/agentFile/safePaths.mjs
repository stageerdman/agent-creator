// An agent file's zip entries → the files an import may read, by their name
// inside the agent ("agent.json", "skills/x/SKILL.md"). Spec §5.1/§5.5: any
// path that could leave the agent (zip-slip, absolute, backslash), any
// symlink and any archive claiming more than the cap is refused outright.
// Finder's "Compress" puts everything in one top folder: that is stripped.

import { BadAgentFile } from "../errors.mjs";

export const MAX_TOTAL_BYTES = 2 * 1024 ** 3;
export const MANIFEST = "agent.json";

const isNoise = (name) => name.endsWith("/") || name.startsWith("__MACOSX/") || name.split("/").pop() === ".DS_Store";

function refuseUnsafe({ name, isSymlink }) {
  const why =
    (isSymlink && "it holds a link") ||
    (name.includes("\\") && "a path uses backslashes") ||
    ((name.startsWith("/") || /^[a-zA-Z]:/.test(name)) && "a path is absolute") ||
    (name.split("/").some((part) => part === "..") && "a path points outside the agent") ||
    (name.includes("\0") && "a path is damaged");
  if (why) throw new BadAgentFile(`${why} ("${name}")`);
}

// "" when agent.json is at the root, "<top>/" when it is one folder down.
function topFolderOf(names) {
  if (names.includes(MANIFEST)) return "";
  const nested = names.filter((name) => name.split("/").length === 2 && name.endsWith(`/${MANIFEST}`));
  if (nested.length !== 1) throw new BadAgentFile(`no ${MANIFEST} inside`);
  return nested[0].slice(0, -MANIFEST.length);
}

// entries: listZip's [{ name, size, isSymlink, read }]. → Map<name, read>.
export function safeEntries(entries, { maxTotal = MAX_TOTAL_BYTES } = {}) {
  entries.forEach(refuseUnsafe);
  const total = entries.reduce((sum, entry) => sum + entry.size, 0);
  if (total > maxTotal) throw new BadAgentFile(`it unpacks to ${total} bytes, over the ${maxTotal} limit`);
  const files = entries.filter((entry) => !isNoise(entry.name));
  const top = topFolderOf(files.map((entry) => entry.name));
  return new Map(files.filter((entry) => entry.name.startsWith(top)).map((entry) => [entry.name.slice(top.length), entry.read]));
}
