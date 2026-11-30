import { test } from "node:test";
import assert from "node:assert/strict";
import { instructionParts, instructionsFrom } from "./instructionParts.mjs";

const draft = "Be kind.\n\n- Ask first\n- Keep it short";
const from = instructionsFrom("Be kind.\n- Ask first", ["notes/a.md", "letters/b.md"]);

test("a line the persona build wrote carries the files it read", () => {
  const parts = instructionParts({ text: draft, draft, from });
  assert.deepEqual(parts[0], { text: "Be kind.", files: ["notes/a.md", "letters/b.md"], by: "sketcher" });
  assert.deepEqual(parts[1].files, ["notes/a.md", "letters/b.md"]);
});

test("one part per non-empty line", () => {
  assert.deepEqual(instructionParts({ text: draft, draft, from }).map((p) => p.text), ["Be kind.", "- Ask first", "- Keep it short"]);
});

test("a line written later in chat has no files, never a guessed link", () => {
  assert.deepEqual(instructionParts({ text: draft, draft, from })[2], { text: "- Keep it short", files: [], by: "sketcher" });
});

test("a hand line, or a system-prompt line the draft lacks, is written by hand", () => {
  const parts = instructionParts({ text: "Be kind.\nMy own rule", draft, handLines: ["Be kind."], from });
  assert.deepEqual(parts.map((p) => p.by), ["hand", "hand"]);
  assert.ok(parts.every((p) => p.files.length === 0));
});

test("before any persona build nothing is known", () => {
  assert.deepEqual(instructionParts({ text: draft, draft }), [
    { text: "Be kind.", files: [] }, { text: "- Ask first", files: [] }, { text: "- Keep it short", files: [] }]);
});

test("no text, no parts", () => {
  assert.deepEqual(instructionParts({}), []);
});
