import { test } from "node:test";
import assert from "node:assert/strict";
import { SKETCHER_TOOLS } from "./sketcherTools.mjs";
import { estimateTokens } from "./tokens.mjs";
import { buildCreatorPrompt, buildTurnMessage } from "../creatorPrompt.mjs";
import { fileSummary } from "../intake/fileSummary.mjs";
import { splitReply } from "../creatorReply.mjs";

test("tools: the system prompt names every registry key, has each tool's line, and stays under 4,000 tokens", () => {
  const prompt = buildCreatorPrompt();
  for (const tool of SKETCHER_TOOLS) {
    assert.match(prompt, new RegExp(`\\b${tool.key}\\b`), tool.key);
    if (tool.prompt) assert.ok(prompt.includes(tool.prompt), tool.key);
  }
  assert.doesNotMatch(prompt, /"paths"/);
  assert.ok(estimateTokens(prompt) < 4000, `${estimateTokens(prompt)} tokens`);
});

test("P3: the file tool (and so GET /api/sketcher/tools) offers a skill route, in the prompt and on Settings", () => {
  const files = SKETCHER_TOOLS.find((tool) => tool.key === "files");
  assert.match(files.prompt, /"skill:<name>"/);
  assert.match(files.description, /a skill/);
});

test("tools: every registry key comes through the draft block parser", () => {
  const block = Object.fromEntries(SKETCHER_TOOLS.map((tool) => [tool.key, 1]));
  assert.deepEqual(Object.keys(splitReply(`hi <draft>${JSON.stringify(block)}</draft>`).patch), SKETCHER_TOOLS.map((tool) => tool.key));
});

test("tools: the <files> part stays under 1,500 tokens with 10,000 files in many deep folders", () => {
  const files = Array.from({ length: 10000 }, (_, n) => ({
    path: `Courses/term-${n % 97}/week-${n % 13}/lesson ${n}.${["mp4", "pdf", "md"][n % 3]}`, feeds: [],
  }));
  const tops = Array.from({ length: 300 }, (_, n) => ({ path: `top-${n}/a long folder name here/x.md`, feeds: ["rag"] }));
  for (const list of [files, [...files, ...tops]]) {
    const summary = fileSummary(list);
    assert.ok(estimateTokens(summary) < 1500, `${estimateTokens(summary)} tokens`);
  }
  assert.match(fileSummary([...files, ...tops]), /- 261 more folders \(261 files\); use "list" to see them\.\n<\/files>$/);
});

test("tools: a turn message with 10,000 files stays small", () => {
  const files = Array.from({ length: 10000 }, (_, n) => ({ path: `f/${n}.md`, feeds: [] }));
  const message = buildTurnMessage({ message: "hi", draft: { name: "", persona: "", instructions: "" }, files });
  assert.ok(estimateTokens(message) < 2000);
});
