import { test } from "node:test";
import assert from "node:assert/strict";
import { extractText } from "../extract.mjs";
import { whyOf } from "../marks.mjs";
import { tinyPdf } from "../testing/tinyPdf.mjs";
import { tinyZip } from "../testing/tinyZip.mjs";
import { readZip, BadZip } from "./zip.mjs";

const reasonOf = (promise) => promise.then(() => "none", (error) => error.reason);
const textOf = async (name, bytes) => (await extractText(name, bytes)).text;

test("the zip reader opens stored and deflated entries and refuses what isn't a zip", () => {
  const entries = readZip(tinyZip({ "a.txt": "stored", "b.txt": "deflated ".repeat(20) }, { deflate: ["b.txt"] }));
  assert.equal(entries.get("a.txt")().toString(), "stored");
  assert.equal(entries.get("b.txt")().toString(), "deflated ".repeat(20));
  assert.throws(() => readZip(Buffer.from("not a zip")), BadZip);
  assert.throws(() => readZip(tinyZip({ "a.txt": "x" }).subarray(0, 40)), BadZip);
});

test("a .docx gives its paragraphs, tabs and breaks; deleted text is dropped", async () => {
  const body = [
    "<w:document><w:body>",
    '<w:p><w:pPr><w:pStyle w:val="Title"/></w:pPr><w:r><w:t>Bread &amp; salt</w:t></w:r></w:p>',
    "<w:p><w:r><w:t>Flour</w:t><w:tab/><w:t>500 g</w:t><w:br/><w:t>Water</w:t></w:r>",
    "<w:del><w:r><w:delText>old words</w:delText></w:r></w:del></w:p>",
    "</w:body></w:document>",
  ].join("");
  const docx = tinyZip({ "[Content_Types].xml": "<Types/>", "word/document.xml": body }, { deflate: ["word/document.xml"] });
  assert.deepEqual(await extractText("recipe.docx", docx), { text: "Bread & salt\n\nFlour\t500 g\nWater", verdict: "ok" });
});

test("an .odt gives its headings and paragraphs", async () => {
  const body = "<office:text><text:h>Rest</text:h><text:p>Let it<text:s/>rest<text:line-break/>overnight</text:p></office:text>";
  assert.equal(await textOf("rest.odt", tinyZip({ mimetype: "application/vnd.oasis.opendocument.text", "content.xml": body })), "Rest\n\nLet it rest\novernight");
});

test("an .epub gives its chapters in spine order, without head or scripts", async () => {
  const chapter = (title, words) =>
    `<html><head><title>${title}</title><style>p{}</style></head><body><h1>${title}</h1><script>x()</script><p>${words}</p></body></html>`;
  const epub = tinyZip({
    mimetype: "application/epub+zip",
    "META-INF/container.xml": '<container><rootfiles><rootfile full-path="OEBPS/content.opf"/></rootfiles></container>',
    "OEBPS/content.opf": [
      '<package><manifest><item id="one" href="one.xhtml"/><item id="two" href="text/two%20b.xhtml"/></manifest>',
      '<spine><itemref idref="two"/><itemref idref="one"/></spine></package>',
    ].join(""),
    "OEBPS/one.xhtml": chapter("One", "Mix &eacute; &#233; &#x2014; done"),
    "OEBPS/text/two b.xhtml": chapter("Two", "Knead first"),
  });
  assert.equal(await textOf("book.epub", epub), "Two\n\nKnead first\n\nOne\n\nMix &eacute; é — done");
});

test("an .rtf gives its text: no font table, Unicode and Windows-1252 letters, paragraphs", async () => {
  const rtf = "{\\rtf1\\ansi{\\fonttbl{\\f0 Helvetica;}}\\f0 Caf\\'e9 au lait\\par \\uc1\\u33600?\\u20013? text\\par\\b bold\\b0}";
  assert.equal(await textOf("note.rtf", Buffer.from(rtf, "latin1")), "Café au lait\n荀中 text\nbold");
});

test("a .pages file is read through its preview PDF", async () => {
  const pages = tinyZip({ "Index/Document.iwa": Buffer.from([0, 1, 2]), "QuickLook/Preview.pdf": tinyPdf([{ words: "Hello from pages preview text" }]) });
  assert.equal(await textOf("letter.pages", pages), "Hello from pages preview text");
});

test("files it can't read are left out on their own, each with a row saying why", async () => {
  const noPreview = tinyZip({ "Index/Document.iwa": Buffer.from([0, 1, 2]) });
  assert.equal(await reasonOf(extractText("letter.pages", noPreview)), "pages-no-preview");
  assert.equal(await reasonOf(extractText("broken.docx", Buffer.from("PK\u0003\u0004 cut off"))), "broken-doc");
  assert.equal(await reasonOf(extractText("empty.docx", tinyZip({ "other.xml": "<x/>" }))), "broken-doc");
  assert.equal(await reasonOf(extractText("note.rtf", Buffer.from("plain words"))), "broken-doc");
  assert.equal(await reasonOf(extractText("deck.key", Buffer.from([1, 0, 2]))), "not-readable-yet");
  assert.equal(await reasonOf(extractText("x.bin", Buffer.from([1, 0, 2]))), "binary");
  assert.equal(whyOf("not-readable-yet", "deck.key"), "Can't read .key files yet · still on this Mac");
  assert.match(whyOf("pages-no-preview"), /Export it as PDF/);
  assert.equal(whyOf("broken-doc"), "Couldn't open it");
  // D6: the row already shows it is left out; the why-line never says it again.
  for (const reason of ["broken-doc", "pages-no-preview", "first-track-only"]) assert.doesNotMatch(whyOf(reason), /left out/, reason);
});
