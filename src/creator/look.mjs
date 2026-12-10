// The agent's look (P7, Reports/agent-icon-spec.md §1.1): what its icon is
// drawn from. { seed, firstSeed, traits, bornAt }. The server sets `seed` once and never
// changes it; `bornAt` is the first Build finish, written once.
//   New agents: seed "p7:" + id, so two agents of one name are never twins
//   and a rename never reshapes. Agents from before P7: seed = their display
//   name then, which draws the very face they already had.

export const NEW_SEED_PREFIX = "p7:";

// `firstSeed` (P11.2) is the sitting it was born with, written once: the Face
// panel's "first sitting" (Reports/character-photo-spec.md §7).
export const newLook = (id) => ({ seed: `${NEW_SEED_PREFIX}${id}`, firstSeed: `${NEW_SEED_PREFIX}${id}`, traits: {}, bornAt: null });

// A look from before P11.2: a "New icon" seed ("p7:<id>:<nonce>") was born as
// "p7:<id>"; any other seed is still the first one.
const firstSeedOf = (seed) => seed.match(/^(p7:[^:]+):/)?.[1] ?? seed;
const withFirstSeed = (look) => (look.firstSeed ? look : { ...look, firstSeed: firstSeedOf(look.seed) });

// Settled looks carry `bornAt` (null or a time); the Identity mock's never did,
// so a migrated name seed is never migrated again on a rename.
const isSettled = (look) => typeof look?.seed === "string" && look.bornAt !== undefined;
const displayName = (draft) => (draft?.name ?? "").trim() || "Untitled";
// An agent from before P7 that was built already has a face: it counts as born.
const bornBefore = ({ build, savedAt }) => (build?.state === "done" && build.endedAt) || savedAt || null;

// The record's look as it must be stored. A look from before P7 (none, or an
// Identity-mock seed) is migrated, one without `firstSeed` gets it; a settled
// one comes back as it is (the same object, so the store knows not to write).
export function settledLook(record) {
  if (isSettled(record.look)) return withFirstSeed(record.look);
  return withFirstSeed({ seed: displayName(record.draft), traits: record.look?.traits ?? {}, bornAt: bornBefore(record) });
}

// The first finish stamps `bornAt`; later finishes leave it. → { look, born }.
export function bornLook(look, at) {
  if (look.bornAt) return { look, born: false };
  return { look: { ...look, bornAt: at }, born: true };
}

// Home → "New icon": a fresh seed of the agent's own ("p7:<id>:<nonce>");
// with `seed` (its Undo) the earlier one comes back. `bornAt` never moves.
// → { look, previous }. A seed that is not a short string is refused (null).
export const MAX_SEED = 200;
export function reseededLook(look, id, { nonce, seed } = {}) {
  const next = seed === undefined ? `${NEW_SEED_PREFIX}${id}:${nonce}` : seed;
  if (typeof next !== "string" || !next.trim() || next.length > MAX_SEED) return null;
  return { look: { ...look, seed: next }, previous: look.seed };
}

// What the icon is drawn from, worked out fresh from the stored record:
// the seed, whether it is born, and the learned files (`dna`, files.mjs dnaOf).
export const iconOf = (look, dna) => ({ seed: look.seed, bornAt: look.bornAt, dna });
