import { test } from "node:test";
import assert from "node:assert/strict";
import { bornLook, MAX_SEED, newLook, reseededLook, settledLook } from "./look.mjs";

const draft = (name) => ({ name, status: "draft" });

test("a new agent's seed is p7: + its id, not born yet", () => {
  assert.deepEqual(newLook("6f2c00000000"), { seed: "p7:6f2c00000000", firstSeed: "p7:6f2c00000000", traits: {}, bornAt: null });
});

test("a look from before P11.2 gets its first sitting once: a New icon seed goes back to p7:<id>", () => {
  const bornAt = "2026-12-10T17:48:03.120Z";
  assert.equal(settledLook({ look: { seed: "p7:abc:a1b2", traits: {}, bornAt } }).firstSeed, "p7:abc");
  assert.equal(settledLook({ look: { seed: "p7:abc", traits: {}, bornAt } }).firstSeed, "p7:abc");
  assert.equal(settledLook({ look: { seed: "Marcus", traits: {}, bornAt } }).firstSeed, "Marcus");
});

test("a chosen sitting never moves the first one", () => {
  const { look } = reseededLook(newLook("x"), "x", { nonce: "a1b2" });
  assert.equal(settledLook({ look }), look);
  assert.equal(look.firstSeed, "p7:x");
});

test("two new agents of the same name are never twins", () => {
  const a = settledLook({ draft: draft("Sales coach"), look: newLook("aaaaaaaaaaaa") });
  const b = settledLook({ draft: draft("Sales coach"), look: newLook("bbbbbbbbbbbb") });
  assert.notEqual(a.seed, b.seed);
});

test("a settled look is kept as it is, whatever the name says", () => {
  const look = { seed: "p7:abc", firstSeed: "p7:abc", traits: {}, bornAt: "2026-12-10T17:48:03.120Z" };
  assert.equal(settledLook({ draft: draft("Renamed"), look }), look);
});

test("an old agent takes its display name as seed, so its face stays the same", () => {
  assert.deepEqual(settledLook({ draft: draft("  Marcus  ") }), { seed: "Marcus", firstSeed: "Marcus", traits: {}, bornAt: null });
  assert.equal(settledLook({ draft: draft("") }).seed, "Untitled");
  assert.equal(settledLook({ draft: {} }).seed, "Untitled");
});

test("a migrated name seed stays after a rename", () => {
  const migrated = settledLook({ draft: draft("Marcus") });
  assert.equal(settledLook({ draft: draft("Max"), look: migrated }), migrated);
});

test("an Identity-mock seed is ignored for the name; its traits are kept", () => {
  const look = settledLook({ draft: draft("Marcus"), look: { seed: "Marcus-2", traits: { warmth: 0.8 } } });
  assert.deepEqual(look, { seed: "Marcus", firstSeed: "Marcus", traits: { warmth: 0.8 }, bornAt: null });
});

test("an old agent that was built or kept counts as born", () => {
  const endedAt = "2026-11-01T10:00:00.000Z";
  const savedAt = "2026-11-02T10:00:00.000Z";
  assert.equal(settledLook({ draft: draft("A"), build: { state: "done", endedAt } }).bornAt, endedAt);
  assert.equal(settledLook({ draft: draft("A"), savedAt }).bornAt, savedAt);
  assert.equal(settledLook({ draft: draft("A"), build: { state: "paused" } }).bornAt, null);
});

test("only the first finish stamps bornAt", () => {
  const first = bornLook(newLook("x"), "2026-12-10T00:00:00.000Z");
  assert.deepEqual(first, { look: { seed: "p7:x", firstSeed: "p7:x", traits: {}, bornAt: "2026-12-10T00:00:00.000Z" }, born: true });
  const again = bornLook(first.look, "2026-12-11T00:00:00.000Z");
  assert.equal(again.born, false);
  assert.equal(again.look.bornAt, "2026-12-10T00:00:00.000Z");
});

test("New icon: a fresh seed of the agent's own, bornAt and traits untouched, the old seed handed back", () => {
  const look = { seed: "p7:x", traits: { warmth: 1 }, bornAt: "2026-12-10T00:00:00.000Z" };
  assert.deepEqual(reseededLook(look, "x", { nonce: "a1b2" }), {
    look: { seed: "p7:x:a1b2", traits: { warmth: 1 }, bornAt: "2026-12-10T00:00:00.000Z" }, previous: "p7:x",
  });
});

test("New icon's Undo puts the earlier seed back, even a name seed from before P7", () => {
  const look = { seed: "p7:x:a1b2", traits: {}, bornAt: null };
  assert.deepEqual(reseededLook(look, "x", { seed: "Marcus" }), { look: { seed: "Marcus", traits: {}, bornAt: null }, previous: "p7:x:a1b2" });
});

test("a seed that is empty, not a string or too long is refused", () => {
  const look = newLook("x");
  for (const seed of ["", "  ", 7, null, "s".repeat(MAX_SEED + 1)]) assert.equal(reseededLook(look, "x", { seed }), null);
});
