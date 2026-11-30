// F15: the Sketcher reads a file only when the user asks. Its draft block
// names the files in "read"; the app hands back each one's .txt copy
// (sourceText/memory.mjs), cut to a size limit, and the Sketcher answers in
// a second step of the same turn (toolStep.mjs). Never automatic: no
// "read", nothing read.

export const MAX_READ_FILES = 3;
export const MAX_READ_CHARS = 12000;

// The distinct paths asked for that are in the agent's list (not removed).
export function askedReads(read, files = []) {
  if (!Array.isArray(read)) return [];
  const known = new Map(files.filter((file) => !file.removed).map((file) => [file.path, file]));
  const paths = read.filter((path) => typeof path === "string").map((path) => path.trim()).filter((path) => known.has(path));
  return [...new Set(paths)].slice(0, MAX_READ_FILES).map((path) => known.get(path));
}

// `readCopy(path)` → the copy's text ("" when none). → [{ path, text, cut } | { path, missing }].
export async function readAsked(files, readCopy) {
  const out = [];
  for (const file of files) {
    const text = file.text === "ok" ? await readCopy(file.path) : "";
    if (!text.trim()) out.push({ path: file.path, missing: file.text && file.text !== "ok" ? file.text : "no text yet" });
    else out.push({ path: file.path, text: text.slice(0, MAX_READ_CHARS), cut: text.length > MAX_READ_CHARS });
  }
  return out;
}

// What was read, as parts of the next step's <turn_context>.
export const readParts = (reads) => reads.map((read) => read.missing
  ? `<file_text path="${read.path}" missing="${read.missing}"></file_text>`
  : `<file_text path="${read.path}"${read.cut ? ` cut="first ${MAX_READ_CHARS} characters"` : ""}>\n${read.text}\n</file_text>`);
