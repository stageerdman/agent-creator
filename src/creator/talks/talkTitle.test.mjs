import { test } from "node:test";
import assert from "node:assert/strict";
import { autoTitle, cleanTitle, findIn } from "./talkTitle.mjs";

test("autoTitle: the first thing you said, cut to five words; nothing yet is Today", () => {
  assert.equal(autoTitle([{ who: "agent", text: "Hi" }, { who: "you", text: " Should I take the job offer now? " }]), "Should I take the job…");
  assert.equal(autoTitle([{ who: "you", text: "Plan my week" }]), "Plan my week");
  assert.equal(autoTitle([{ who: "you", text: "  " }]), "Today");
  assert.equal(autoTitle([]), "Today");
});

test("cleanTitle trims, folds spaces and caps at 80", () => {
  assert.equal(cleanTitle("  The   offer "), "The offer");
  assert.equal(cleanTitle(undefined), "");
  assert.equal(cleanTitle("x".repeat(90)).length, 80);
});

test("findIn: a line hit carries the line, a title-only hit null, no hit is null", () => {
  const lines = [{ who: "you", text: "About the Offer" }, { who: "agent", text: "Take it.", used: [] }];
  assert.deepEqual(findIn({ title: "Job" }, lines, "offer"), { line: { who: "you", text: "About the Offer" } });
  assert.deepEqual(findIn({ title: "Job talk" }, lines, "JOB"), { line: null });
  assert.equal(findIn({ title: "Job" }, lines, "moon"), null);
  assert.deepEqual(findIn({ title: "Job" }, lines, " "), { line: null });
});
