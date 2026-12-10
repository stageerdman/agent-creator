// How an agent is described in a line and shown as a Home row. Its own
// module so agents.mjs and the agent file (agentFile/) share it without a cycle.

import { isDraft } from "./draft.mjs";
import { dnaOf } from "./files.mjs";
import { photoUrl } from "./face/face.mjs";

// The home's one-line description: the first sentence of persona, else of
// instructions, cut to about 80 characters. Empty when neither has text.
export function shortDescription({ persona = "", instructions = "" } = {}) {
  const text = (persona.trim() || instructions.trim()).replace(/\s+/g, " ");
  const first = text.match(/^.*?[.!?](?=\s|$)/)?.[0] ?? text;
  return first.length > 80 ? `${first.slice(0, 79).trimEnd()}…` : first;
}

// The description shown everywhere: the hand-written line, else the automatic one.
export const describe = (draft) => (draft.description ?? "").trim() || shortDescription(draft);

// The home sorts and ages rows by createdAt. Records written before the store
// kept it fall back to updatedAt: never undefined, never "now".
// `dna` is what the row's Fireflies DNA logo draws (files.mjs dnaOf).
// `isDraft` tells the app to open it in agent design (draft.mjs isDraft).
// `look` is what its icon is drawn from: { seed, firstSeed, traits, bornAt } (look.mjs);
// `photo` the face shown instead when there is one, else null (face/face.mjs).
export function summary({ id, draft, files, look, face, createdAt, updatedAt }) {
  const born = createdAt || updatedAt;
  return {
    id, isDraft: isDraft(draft), draft: { name: draft.name, status: draft.status, description: describe(draft) },
    createdAt: born, updatedAt, dna: dnaOf(files, born), look, photo: photoUrl(id, face),
  };
}
