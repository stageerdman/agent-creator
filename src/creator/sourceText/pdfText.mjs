// A PDF's bytes → its text, page by page, with a verdict. A page with an
// image and next to no text is a picture of a page (scanned): its words are
// missing. Text that is mostly junk glyphs means a broken font.

import { getDocumentProxy, getResolvedPDFJS } from "unpdf";
import { CantExtract } from "../errors.mjs";

const MIN_PAGE_CHARS = 20;
const JUNK_SHARE = 0.05;
// U+FFFD, private-use glyphs, control characters and pdf.js's "(cid:12)".
const JUNK = /�|[-]|[\u0000-\u0008\u000B\u000C\u000E-\u001F]|\(cid:\d+\)/g;

const hasText = (page) => page.text.replace(/\s+/g, "").length >= MIN_PAGE_CHARS;

export function junkShare(text) {
  const visible = text.replace(/\s+/g, "").length;
  return visible ? (text.match(JUNK) ?? []).join("").length / visible : 0;
}

// [{ text, hasImage }] → "ok" | "partly-scanned" | "garbled-pdf";
// throws CantExtract "scanned-pdf" or "empty" when no page has text.
export function judgePdf(name, pages) {
  const withText = pages.filter(hasText);
  const scanned = pages.filter((page) => !hasText(page) && page.hasImage);
  if (!withText.length) throw new CantExtract(name, scanned.length ? "scanned-pdf" : "empty");
  if (scanned.length) return "partly-scanned";
  return junkShare(withText.map((page) => page.text).join("")) > JUNK_SHARE ? "garbled-pdf" : "ok";
}

async function pageOf(pdf, number, imageOps) {
  const page = await pdf.getPage(number);
  const content = await page.getTextContent();
  const text = content.items.map((item) => item.str + (item.hasEOL ? "\n" : "")).join("");
  const { fnArray } = await page.getOperatorList();
  return { text: text.trim(), hasImage: fnArray.some((op) => imageOps.has(op)) };
}

async function readPages(name, bytes) {
  try {
    const { OPS } = await getResolvedPDFJS();
    const imageOps = new Set([OPS.paintImageXObject, OPS.paintInlineImageXObject, OPS.paintImageMaskXObject]);
    const pdf = await getDocumentProxy(new Uint8Array(bytes));
    const pages = [];
    for (let number = 1; number <= pdf.numPages; number++) pages.push(await pageOf(pdf, number, imageOps));
    return pages;
  } catch (error) {
    throw new CantExtract(name, "unreadable-pdf", error);
  }
}

// → { text, verdict }: the pages' text joined by a blank line.
export async function pdfText(name, bytes) {
  const pages = await readPages(name, bytes);
  const verdict = judgePdf(name, pages);
  return { text: pages.map((page) => page.text).filter(Boolean).join("\n\n"), verdict };
}
