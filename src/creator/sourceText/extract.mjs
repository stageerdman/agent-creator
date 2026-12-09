// A file's bytes → its plain text and a verdict ("ok" or a doubtful reason
// from marks.mjs). PDFs page by page (pdfText.mjs); any other file is read
// as UTF-8 and refused when it is binary. One job: no disk, no store, so the
// same rule serves scans and page uploads. Audio and video are not read
// here: their words need the transcriber (transcribe.mjs).

import { CantExtract } from "../errors.mjs";
import { isMedia, kindOf } from "../intake/kinds.mjs";
import { LIMITS, PENDING } from "./marks.mjs";
import { pdfText } from "./pdfText.mjs";
import { canReadDocument, documentText } from "./documents/documentText.mjs";

const isPdf = (name, bytes) => /\.pdf$/i.test(name) || bytes.subarray(0, 5).toString("latin1") === "%PDF-";

// → { text (never empty), verdict }, or throws CantExtract with a reason
// ("media" = not transcribed yet, "binary", "not-readable-yet", "broken-doc",
// "pages-no-preview", "empty", "scanned-pdf", "unreadable-pdf").
export async function extractText(name, bytes) {
  if (isMedia(name)) throw new CantExtract(name, PENDING);
  const result = await readerOf(name, bytes)(name, bytes);
  if (!result.text.trim()) throw new CantExtract(name, "empty");
  return result;
}

function readerOf(name, bytes) {
  if (canReadDocument(name)) return documentText;
  return isPdf(name, bytes) ? pdfText : utf8Text;
}

// A document or image we can't read yet is a known kind, not junk.
const binaryReason = (name) => (["document", "image"].includes(kindOf(name)) ? "not-readable-yet" : "binary");

function utf8Text(name, bytes) {
  if (bytes.includes(0)) throw new CantExtract(name, binaryReason(name));
  const text = bytes.toString("utf8").replace(/^﻿/, "");
  const badShare = (text.match(/�/g) ?? []).length / Math.max(1, text.length);
  return { text, verdict: badShare > LIMITS.badEncodingShare ? "bad-encoding" : "ok" };
}
