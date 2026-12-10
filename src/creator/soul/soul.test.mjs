import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { ideasOf } from "./soul.mjs";
import { instructionParts } from "../instructionParts.mjs";

const partsOf = (text, options = {}) => instructionParts({ text, draft: text, ...options });

test("a real persona gives one idea per mental model and per pursued value", async () => {
  const text = await readFile(new URL("../../../.claude/skills/tony-robbins-perspective/instructions.md", import.meta.url), "utf8");
  const ideas = ideasOf(partsOf(text));
  assert.equal(ideas.length, 13);
  assert.equal(ideas[0].text, "Decisions — not conditions — determine destiny");
  assert.equal(ideas[6].text, "Love is not a trade");
  assert.equal(ideas[7].text, "Congruence between what someone says and what their body does.");
  assert.equal(ideas[12].text, "Turning abstract claims into measurable numbers.");
});

test("ideas never carry the build's whole file list (S29c)", () => {
  const text = "## Core Mental Models\n### Model 1: Focus";
  const ideas = ideasOf(partsOf(text, { from: { files: ["a.md", "b.md"], lines: text.split("\n") } }));
  assert.deepEqual(ideas, [{ text: "Focus", files: [], by: "sketcher" }]);
});

test("a sentence the user typed is their idea (S29d)", () => {
  const draft = "## Values\n**What I pursue**: Truth.";
  const text = `${draft}\nKindness first.\n**What I reject**: Lies.`;
  const ideas = ideasOf(instructionParts({ text, draft, from: { files: [], lines: [] } }));
  assert.deepEqual(ideas, [{ text: "Truth.", files: [], by: "sketcher" }, { text: "Kindness first.", files: [], by: "hand" }]);
});

test("models outside their section, and personas without the sections, give no ideas", () => {
  assert.deepEqual(ideasOf(partsOf("## Agentic Protocol\n### Step 1: Classify\nPlain text.")), []);
  assert.deepEqual(ideasOf([]), []);
});
