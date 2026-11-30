import { test } from "node:test";
import assert from "node:assert/strict";
import { addGrant, covering, emptyBook, isBlocked, takeBack, wasTakenBack } from "./grants.mjs";
import { receiptNote, receiptOf } from "./receipt.mjs";

const at = "2026-11-30T10:00:00.000Z";

test("addGrant: a folder inside a granted one is already seen and adds nothing", () => {
  const { book } = addGrant(emptyBook(), "/u/Courses", { at });
  const inner = addGrant(book, "/u/Courses/week1", { at });
  assert.equal(inner.already, true);
  assert.equal(inner.book, book);
  assert.equal(covering(book, "/u/Courses2"), null);
});

test("addGrant: a folder above older grants takes their place", () => {
  const one = addGrant(emptyBook(), "/u/Courses/a", { at }).book;
  const { book, already } = addGrant(one, "/u/Courses", { at, how: "undo" });
  assert.equal(already, false);
  assert.deepEqual(book.grants, [{ folder: "/u/Courses", grantedAt: at, how: "undo" }]);
});

test("takeBack: files of the folder are blocked until a grant covers them again", () => {
  const granted = addGrant(emptyBook(), "/u/Courses", { at }).book;
  assert.equal(takeBack(granted, "/u/Other", { at }), null);
  const back = takeBack(granted, "/u/Courses", { at });
  assert.deepEqual(back.grants, []);
  assert.equal(wasTakenBack(back, "/u/Courses"), true);
  assert.equal(isBlocked(back, "/u/Courses/a.md"), true);
  assert.equal(isBlocked(back, "/u/Desk/a.md"), false);
  assert.equal(isBlocked(back, undefined), false);
  const again = addGrant(back, "/u/Courses", { at, how: "undo" }).book;
  assert.equal(isBlocked(again, "/u/Courses/a.md"), false);
  assert.equal(wasTakenBack(again, "/u/Courses"), false);
});

test("receiptOf: counts the folder's files and why some can't be used", () => {
  const files = [
    { path: "Courses/a.md", size: 10, source: "/u/Courses/a.md" },
    { path: "Courses/talk.mp4", size: 900, source: "/u/Courses/talk.mp4" },
    { path: "Courses/scan.pdf", size: 50, source: "/u/Courses/scan.pdf", text: "unreadable-pdf" },
    { path: "Courses/blank.txt", size: 0, source: "/u/Courses/blank.txt" },
    { path: "Courses/pic.png", size: 30, source: "/u/Courses/pic.png" },
    { path: "Courses/gone.md", size: 3, source: "/u/Courses/gone.md", removed: true },
    { path: "notes/b.md", size: 10 },
  ];
  const counts = receiptOf(files, "/u/Courses");
  assert.deepEqual(counts, { files: 5, media: 1, scans: 1, unreadable: 2 });
  assert.equal(
    receiptNote("Courses", counts),
    `The user let you see the folder "Courses": 5 files came into the agent's DNA; 1 are audio or video and need a transcript; 1 are scanned PDFs with no text; 2 can't be read. Use "list" to see them.`,
  );
  assert.equal(receiptNote("A", { files: 2, media: 0, scans: 0, unreadable: 0 }), `The user let you see the folder "A": 2 files came into the agent's DNA. Use "list" to see them.`);
});
