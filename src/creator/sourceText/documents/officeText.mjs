// Zip-based office files → plain text: Word (.docx) and OpenDocument (.odt)
// keep their body in one XML entry. Each format only names that entry and
// its tags; markupText does the rest.

import { readZip, BadZip } from "./zip.mjs";
import { markupText } from "./plainText.mjs";

export const entryText = (entries, name) => {
  const read = entries.get(name);
  if (!read) throw new BadZip(`no "${name}" inside`);
  return read().toString("utf8");
};

export function docxText(bytes) {
  return markupText(entryText(readZip(bytes), "word/document.xml"), {
    paragraphs: ["w:p"],
    empties: { "w:br": "\n", "w:cr": "\n", "w:tab": "\t" },
    drop: ["w:pPr", "w:delText", "w:instrText"],
  });
}

export function odtText(bytes) {
  return markupText(entryText(readZip(bytes), "content.xml"), {
    paragraphs: ["text:p", "text:h"],
    empties: { "text:line-break": "\n", "text:tab": "\t", "text:s": " " },
  });
}
