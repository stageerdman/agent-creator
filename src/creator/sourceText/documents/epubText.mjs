// An .epub → its chapters' text in reading order. container.xml names the
// package file (OPF); its manifest maps ids to files, its spine lists the
// ids in reading order. Chapter paths are relative to the OPF's folder.

import { readZip, BadZip } from "./zip.mjs";
import { markupText } from "./plainText.mjs";
import { entryText } from "./officeText.mjs";

const HTML = {
  paragraphs: ["p", "div", "h1", "h2", "h3", "h4", "h5", "h6", "li", "tr", "blockquote", "pre", "section"],
  empties: { br: "\n" },
  drop: ["head", "script", "style"],
};

const attributeOf = (tag, name) => tag.match(new RegExp(`\\s${name}\\s*=\\s*["']([^"']*)["']`, "i"))?.[1];
const tagsNamed = (xml, name) => xml.match(new RegExp(`<(?:[\\w-]+:)?${name}\\b[^>]*>`, "gi")) ?? [];

function packagePath(entries) {
  const rootfile = tagsNamed(entryText(entries, "META-INF/container.xml"), "rootfile")[0];
  const path = rootfile && attributeOf(rootfile, "full-path");
  if (!path) throw new BadZip("no package file named in container.xml");
  return path;
}

// → the chapter entry names, in spine order.
export function spineOf(opf, opfPath) {
  const folder = opfPath.includes("/") ? opfPath.slice(0, opfPath.lastIndexOf("/") + 1) : "";
  const hrefById = new Map(tagsNamed(opf, "item").map((tag) => [attributeOf(tag, "id"), attributeOf(tag, "href")]));
  return tagsNamed(opf, "itemref")
    .map((tag) => hrefById.get(attributeOf(tag, "idref")))
    .filter(Boolean)
    .map((href) => folder + decodeURIComponent(href.split("#")[0]));
}

export function epubText(bytes) {
  const entries = readZip(bytes);
  const opfPath = packagePath(entries);
  const chapters = spineOf(entryText(entries, opfPath), opfPath).filter((name) => entries.has(name));
  return chapters.map((name) => markupText(entryText(entries, name), HTML)).filter(Boolean).join("\n\n");
}
