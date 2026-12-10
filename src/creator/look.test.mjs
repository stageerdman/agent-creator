import { test } from "node:test";
import assert from "node:assert/strict";
import { bornLook, newLook, settledLook } from "./look.mjs";

const draft = (name) => ({ name, status: "draft" });

test("a new agent's seed is p7: + its id, not born yet", () => {
  assert.deepEqual(newLook("6f2c00000000"), { seed: "p7:6f2c00000000", traits: {}, bornAt: null });
});

test("two new agents of the same name are never twins", () => {
  const a = settledLook({ draft: draft("Sales coach"), look: newLook("aaaaaaaaaaaa") });
  const b = settledLook({ draft: draft("Sales coach"), look: newLook("bbbbbbbbbbbb") });
  assert.notEqual(a.seed, b.seed);
});

test("a settled look is kept as it is, whatever the name says", () => {
  const look = { seed: "p7:abc", traits: {}, bornAt: "2026-12-10T17:48:03.120Z" };
  assert.equal(settledLook({ draft: draft("Renamed"), look }), look);
});

test("an old agent takes its display name as seed, so its face stays the same", () => {
  assert.deepEqual(settledLook({ draft: draft("  Marcus  ") }), { seed: "Marcus", traits: {}, bornAt: null });
  assert.equal(settledLook({ draft: draft("") }).seed, "Untitled");
  assert.equal(settledLook({ draft: {} }).seed, "Untitled");
});

test("a migrated name seed stays after a rename", () => {
  const migrated = settledLook({ draft: draft("Marcus") });
  assert.equal(settledLook({ draft: draft("Max"), look: migrated }), migrated);
});

test("an Identity-mock seed is ignored for the name; its traits are kept", () => {
  const look = settledLook({ draft: draft("Marcus"), look: { seed: "Marcus-2", traits: { warmth: 0.8 } } });
  assert.deepEqual(look, { seed: "Marcus", traits: { warmth: 0.8 }, bornAt: null });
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
  assert.deepEqual(first, { look: { seed: "p7:x", traits: {}, bornAt: "2026-12-10T00:00:00.000Z" }, born: true });
  const again = bornLook(first.look, "2026-12-11T00:00:00.000Z");
  assert.equal(again.born, false);
  assert.equal(again.look.bornAt, "2026-12-10T00:00:00.000Z");
});
