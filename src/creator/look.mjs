// The agent's look (P7, P11): the face's seed and the trait sliders the
// Identity panel set. The server keeps whatever trait keys the app sends
// (the app owns the list, mock-data.js TRAITS); it only checks the shape.

import { BadInput } from "./errors.mjs";

const SEED_MAX = 200;
const TRAITS_MAX = 8;
const TRAIT_KEY = /^[a-z]+$/;

// → { seed, traits: { key: 0..1 } }, or BadInput naming what's wrong.
export function cleanLook({ seed, traits = {} } = {}) {
  if (typeof seed !== "string" || !seed.trim() || seed.length > SEED_MAX) {
    throw new BadInput(`A look needs a seed: text of 1 to ${SEED_MAX} characters.`);
  }
  if (!traits || typeof traits !== "object" || Array.isArray(traits)) throw new BadInput("Traits must be an object of key: number.");
  const entries = Object.entries(traits);
  if (entries.length > TRAITS_MAX) throw new BadInput(`At most ${TRAITS_MAX} traits.`);
  for (const [key, value] of entries) {
    if (!TRAIT_KEY.test(key)) throw new BadInput(`Not a trait name: ${JSON.stringify(key)}.`);
    if (typeof value !== "number" || !(value >= 0 && value <= 1)) throw new BadInput(`Trait ${key} must be a number from 0 to 1.`);
  }
  return { seed, traits: Object.fromEntries(entries) };
}
