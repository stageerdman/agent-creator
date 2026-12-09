import { test } from "node:test";
import assert from "node:assert/strict";
import { decide, feedFingerprint, isClear, needsReading, problemsOf, workflowFiles } from "./gate.mjs";

const file = (path, fields = {}) => ({ path, name: path.split("/").at(-1), size: 10, feeds: ["rag"], ...fields });

test("workflowFiles picks each workflow's feed and never a removed file", () => {
  const files = [file("a.md"), file("b.md", { feeds: ["instructions"] }), file("c.md", { feeds: ["skill:x"] }), file("d.md", { removed: true })];
  assert.deepEqual(workflowFiles(files, "knowledge").map((f) => f.path), ["a.md"]);
  assert.deepEqual(workflowFiles(files, "instructions").map((f) => f.path), ["b.md"]);
  assert.deepEqual(workflowFiles(files, "skills").map((f) => f.path), ["c.md"]);
  assert.throws(() => workflowFiles(files, "nope"), /No workflow/);
});

test("needsReading: unread, pending and failed files; a changed original; not ok, doubtful or left out", () => {
  assert.equal(needsReading(file("a.mp3")), true);
  assert.equal(needsReading(file("a.mp3", { text: "media" })), true);
  assert.equal(needsReading(file("a.pdf", { text: "scanned-pdf" })), true);
  assert.equal(needsReading(file("a.pdf", { text: "scanned-pdf", decision: { fix: "leave-out", by: "user" } })), false);
  assert.equal(needsReading(file("a.md", { text: "ok", seen: "10:1" }), "10:1"), false);
  assert.equal(needsReading(file("a.md", { text: "ok", seen: "10:1" }), "12:2"), true);
  assert.equal(needsReading(file("a.mp3", { text: "little-speech" })), false);
});

test("a file left out on its own (G4) is never a problem and isn't read again until it changes", () => {
  const files = ["broken-doc", "pages-no-preview", "not-readable-yet"].map((text, i) => file(`f${i}.docx`, { text, seen: "10:1" }));
  assert.deepEqual(problemsOf(files), []);
  assert.equal(isClear(files), true);
  assert.equal(needsReading(files[0], "10:1"), false);
  assert.equal(needsReading(files[0], "12:2"), true);
});

test("problemsOf shows failed and undecided doubtful files with their words and fixes", () => {
  const files = [
    file("ok.md", { text: "ok" }),
    file("talk.mp3", { text: "little-speech" }),
    file("scan.pdf", { text: "scanned-pdf" }),
    file("gone.pdf", { text: "empty", decision: { fix: "leave-out", by: "user" } }),
    file("lost.md"),
  ];
  const problems = problemsOf(files, new Map([["talk.mp3", "x".repeat(500)]]));
  assert.deepEqual(problems.map((p) => [p.path, p.kind, p.level, p.reason]), [
    ["talk.mp3", "audio", "doubtful", "little-speech"],
    ["scan.pdf", "pdf", "failed", "scanned-pdf"],
    ["lost.md", "text", "failed", "no-copy"],
  ]);
  assert.equal(problems[0].start.length, 300);
  assert.equal(problems[0].why, "Very little speech: mostly music or silence");
  assert.deepEqual(problems[0].fixes, ["keep", "leave-out", "fix-text"]);
  assert.equal(problems[1].start, null);
  assert.equal(isClear(files), false);
});

test("many files with no transcriber are one problem whose only fix is leave-out", () => {
  const files = Array.from({ length: 12 }, (_, i) => file(`v${i}.mp4`, { text: "no-transcriber" }));
  const problems = problemsOf([...files, file("s.pdf", { text: "scanned-pdf" })]);
  assert.equal(problems.length, 2);
  const grouped = problems.find((p) => p.reason === "no-transcriber");
  assert.equal(grouped.paths.length, 12);
  assert.deepEqual(grouped.fixes, ["leave-out"]);
});

test("keep makes a doubtful file ok and remembers why; undo brings the mark back", () => {
  const { files, changed } = decide([file("t.mp3", { text: "low-confidence" })], ["t.mp3"], "keep");
  assert.deepEqual(changed, ["t.mp3"]);
  assert.equal(files[0].text, "ok");
  assert.equal(files[0].kept, "low-confidence");
  assert.deepEqual(files[0].decision, { fix: "keep", by: "user" });
  const back = decide(files, ["t.mp3"], "undo").files[0];
  assert.equal(back.text, "low-confidence");
  assert.equal(back.decision, undefined);
  assert.equal(back.kept, undefined);
  assert.equal(isClear([back]), false);
});

test("leave-out clears a failed file's problem; keep is refused on a failed file", () => {
  const files = [file("s.pdf", { text: "scanned-pdf" })];
  assert.throws(() => decide(files, ["s.pdf"], "keep"), /can't take "keep"/);
  const left = decide(files, ["s.pdf"], "leave-out").files;
  assert.equal(left[0].text, "scanned-pdf");
  assert.equal(isClear(left), true);
  assert.throws(() => decide(files, ["nope.md"], "leave-out"), /No file/);
  assert.throws(() => decide(files, ["s.pdf"], "burn"), /must be one of/);
});

test("a read file with only its first sound track read may be left out, losing its ok mark until undo (G20)", () => {
  const files = [file("talk.mp4", { text: "ok", firstTrackOf: 2 }), file("plain.md", { text: "ok" })];
  assert.throws(() => decide(files, ["plain.md"], "leave-out"), /can't take "leave-out"/);
  const left = decide(files, ["talk.mp4"], "leave-out").files;
  assert.equal(left[0].text, "first-track-only", "builders only take ok copies, so it feeds nothing");
  assert.equal(isClear(left), true, "never a problem at the gate");
  assert.equal(needsReading(left[0], null), false);
  const back = decide(left, ["talk.mp4"], "undo").files[0];
  assert.deepEqual([back.text, "decision" in back, "kept" in back], ["ok", false, false]);
});

test("the AI may keep or leave out, but never changes the user's decision", () => {
  const files = [
    file("a.mp3", { text: "little-speech" }),
    file("b.mp3", { text: "media", decision: { fix: "leave-out", by: "user" } }),
    file("c.pdf", { text: "scanned-pdf" }),
  ];
  const { files: next, changed } = decide(files, ["a.mp3", "b.mp3", "c.pdf", "unknown.md"], "keep", "ai");
  assert.deepEqual(changed, ["a.mp3"]);
  assert.deepEqual(next[0].decision, { fix: "keep", by: "ai" });
  assert.deepEqual(next[1].decision, { fix: "leave-out", by: "user" });
  assert.throws(() => decide(files, ["a.mp3"], "undo", "ai"), /must be one of/);
});

test("feedFingerprint changes with the agent, the files, their marks and decisions only", () => {
  const files = [file("a.md", { text: "ok" }), file("b.md", { text: "ok" })];
  const base = feedFingerprint("x", "knowledge", files);
  assert.equal(feedFingerprint("x", "knowledge", [...files].reverse()), base);
  assert.notEqual(feedFingerprint("y", "knowledge", files), base);
  assert.notEqual(feedFingerprint("x", "instructions", files), base);
  assert.notEqual(feedFingerprint("x", "knowledge", [files[0], { ...files[1], size: 11 }]), base);
  assert.notEqual(feedFingerprint("x", "knowledge", [files[0], { ...files[1], decision: { fix: "keep" } }]), base);
});
