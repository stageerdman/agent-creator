// What a granted folder brought in, counted once for the card's receipt line
// and the Sketcher's line, so both say the same (DESIGN §T2 C, D7). Pure.
//
// A file's text mark wins when it has one (sourceText/memory.mjs); a file
// not copied yet is judged the way extraction would: media by extension,
// size 0 is empty, images hold no text.

import { isInside } from "./paths.mjs";
import { kindOf } from "../intake/kinds.mjs";

// → "media" | "unreadable-pdf" | "binary" | "empty" | null (readable, or can't tell yet).
export function unusableReason(file) {
  if (file.text && file.text !== "ok") return file.text;
  const kind = kindOf(file.path);
  if (kind === "audio" || kind === "video") return "media";
  if (file.size === 0) return "empty";
  return kind === "image" ? "binary" : null;
}

// → { files, media, scans, unreadable } for the DNA files whose original is in `folder`.
export function receiptOf(files, folder) {
  const counts = { files: 0, media: 0, scans: 0, unreadable: 0 };
  for (const file of files) {
    if (file.removed || !isInside(file.source, folder)) continue;
    counts.files += 1;
    const reason = unusableReason(file);
    if (reason === "media") counts.media += 1;
    else if (reason === "unreadable-pdf") counts.scans += 1;
    else if (reason) counts.unreadable += 1;
  }
  return counts;
}

// The one line the Sketcher gets after a grant, with the receipt's numbers.
export function receiptNote(name, { files, media, scans, unreadable }) {
  const parts = [`The user let you see the folder "${name}": ${files} files came into the agent's DNA`];
  if (media) parts.push(`${media} are audio or video and need a transcript`);
  if (scans) parts.push(`${scans} are scanned PDFs with no text`);
  if (unreadable) parts.push(`${unreadable} can't be read`);
  return `${parts.join("; ")}. Use "list" to see them.`;
}
