// Office documents read on this Mac, no AI: .docx, .odt, .rtf, .epub, and
// .pages through the preview PDF Pages saves inside the file. A file that
// won't open is "broken-doc"; a .pages without a preview is
// "pages-no-preview". Both are left out with a row that says why.

import { CantExtract } from "../../errors.mjs";
import { extensionOf } from "../../intake/kinds.mjs";
import { pdfText } from "../pdfText.mjs";
import { docxText, odtText } from "./officeText.mjs";
import { epubText } from "./epubText.mjs";
import { rtfText } from "./rtfText.mjs";
import { readZip } from "./zip.mjs";

const PAGES_PREVIEW = "QuickLook/Preview.pdf";

async function pagesText(name, bytes) {
  const preview = readZip(bytes).get(PAGES_PREVIEW);
  if (!preview) throw new CantExtract(name, "pages-no-preview");
  return pdfText(name, preview());
}

const asOk = (read) => (name, bytes) => ({ text: read(bytes), verdict: "ok" });

const READERS = {
  docx: asOk(docxText),
  odt: asOk(odtText),
  epub: asOk(epubText),
  rtf: asOk(rtfText),
  pages: pagesText,
};

export const canReadDocument = (name) => Object.hasOwn(READERS, extensionOf(name));

// → { text, verdict }; throws CantExtract.
export async function documentText(name, bytes) {
  try {
    return await READERS[extensionOf(name)](name, bytes);
  } catch (error) {
    if (error instanceof CantExtract) throw error;
    throw new CantExtract(name, "broken-doc", error);
  }
}
