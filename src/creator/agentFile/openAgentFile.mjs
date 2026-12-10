// An agent file's bytes → its checked manifest and a way to read its parts.
// Everything that can go wrong with the file itself (not a zip, damaged,
// unsafe paths, no or bad agent.json) is a BadAgentFile.

import { BadAgentFile } from "../errors.mjs";
import { BadZip, listZip } from "../sourceText/documents/zip.mjs";
import { readManifest } from "./manifest.mjs";
import { MANIFEST, safeEntries } from "./safePaths.mjs";

function unzipped(work) {
  try {
    return work();
  } catch (error) {
    if (error instanceof BadZip) throw new BadAgentFile(`it is not a zip file we can read (${error.message})`, error);
    throw error;
  }
}

// → { manifest (readManifest), bytes(name) → Buffer | null, text(name) → string | null }.
export function openAgentFile(bytes) {
  const entries = unzipped(() => safeEntries(listZip(bytes)));
  const read = (name) => (name && entries.has(name) ? unzipped(entries.get(name)) : null);
  const text = (name) => read(name)?.toString("utf8") ?? null;
  return { manifest: readManifest(text(MANIFEST)), bytes: read, text };
}
