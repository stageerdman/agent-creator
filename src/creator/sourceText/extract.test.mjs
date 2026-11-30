import { test } from "node:test";
import assert from "node:assert/strict";
import { extractText } from "./extract.mjs";
import { judgePdf } from "./pdfText.mjs";
import { tinyPdf } from "./testing/tinyPdf.mjs";

const reasonOf = (promise) => promise.then(() => "none", (error) => error.reason);
const LINE = "Bread needs flour, water and salt";

test("text files come back as they are, without a BOM", async () => {
  assert.deepEqual(await extractText("a.md", Buffer.from("﻿# Hi\nthere")), { text: "# Hi\nthere", verdict: "ok" });
  assert.equal((await extractText("notes", Buffer.from("plain"))).text, "plain");
});

test("a Windows-1250 file read as UTF-8 is bad-encoding, its copy kept", async () => {
  const cp1250 = Buffer.from([0x50, 0xf8, 0xed, 0x6c, 0x69, 0x9a, 0x20, 0x9e, 0x6c, 0x75, 0x9d, 0x6f, 0x75, 0xe8, 0x6b, 0xfd]);
  const { text, verdict } = await extractText("czech.txt", cp1250);
  assert.equal(verdict, "bad-encoding");
  assert.ok(text.length);
});

test("a PDF gives its pages' words, joined by a blank line", async () => {
  const { text, verdict } = await extractText("doc.pdf", tinyPdf([{ words: LINE }, { words: "Then the dough rests overnight" }]));
  assert.equal(verdict, "ok");
  assert.equal(text, `${LINE}\n\nThen the dough rests overnight`);
});

test("a PDF of page pictures is scanned-pdf; half pictures is partly-scanned", async () => {
  assert.equal(await reasonOf(extractText("scan.pdf", tinyPdf([{ image: true }, { image: true }]))), "scanned-pdf");
  const half = await extractText("half.pdf", tinyPdf([{ words: LINE }, { image: true }]));
  assert.deepEqual(half, { text: LINE, verdict: "partly-scanned" });
});

test("a page with a picture and its words is not scanned", async () => {
  assert.equal((await extractText("fig.pdf", tinyPdf([{ words: LINE, image: true }]))).verdict, "ok");
});

test("junk glyphs from a broken font are garbled-pdf", () => {
  const junk = "(cid:12)(cid:7) ".repeat(10);
  assert.equal(judgePdf("x.pdf", [{ text: `${LINE} ${junk}`, hasImage: false }]), "garbled-pdf");
  assert.equal(judgePdf("x.pdf", [{ text: LINE, hasImage: false }]), "ok");
});

test("binary, empty and broken PDFs are refused with a reason", async () => {
  assert.equal(await reasonOf(extractText("x.bin", Buffer.from([1, 0, 2]))), "binary");
  assert.equal(await reasonOf(extractText("e.txt", Buffer.from("  \n"))), "empty");
  assert.equal(await reasonOf(extractText("blank.pdf", tinyPdf([{}]))), "empty");
  assert.equal(await reasonOf(extractText("bad.pdf", Buffer.from("%PDF-1.4 nonsense"))), "unreadable-pdf");
});

test("audio and video are left for the transcriber, even when their bytes look like text", async () => {
  assert.equal(await reasonOf(extractText("talk.MP4", Buffer.from("looks like text"))), "media");
  assert.equal(await reasonOf(extractText("talks/day1.mp3", Buffer.from([1, 0, 2]))), "media");
});
