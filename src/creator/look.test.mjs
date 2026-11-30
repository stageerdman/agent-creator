import { test } from "node:test";
import assert from "node:assert/strict";
import { cleanLook } from "./look.mjs";
import { BadInput } from "./errors.mjs";

test("cleanLook keeps a seed and traits in 0..1", () => {
  assert.deepEqual(cleanLook({ seed: "Marcus-3", traits: { warmth: 0.7, edge: 0, calm: 1 } }), {
    seed: "Marcus-3", traits: { warmth: 0.7, edge: 0, calm: 1 },
  });
});

test("cleanLook without traits keeps the seed alone", () => {
  assert.deepEqual(cleanLook({ seed: "x" }), { seed: "x", traits: {} });
});

test("cleanLook refuses a bad seed, key or value", () => {
  for (const look of [
    {}, { seed: "" }, { seed: "  " }, { seed: 3 }, { seed: "x".repeat(201) },
    { seed: "x", traits: [] }, { seed: "x", traits: { Warmth: 0.5 } }, { seed: "x", traits: { warmth: 1.5 } },
    { seed: "x", traits: { warmth: Number.NaN } }, { seed: "x", traits: { warmth: "0.5" } },
    { seed: "x", traits: Object.fromEntries("abcdefghi".split("").map((k) => [k, 0.5])) },
  ]) {
    assert.throws(() => cleanLook(look), BadInput, JSON.stringify(look));
  }
});
