// Does an imported agent clash with one the user already has? Same name (any
// case, outer spaces ignored) or same agent file id. An import never
// overwrites: the user keeps both, the new one under the next free name.

import { fileIdOf } from "./fileId.mjs";

const key = (name) => name.trim().toLowerCase();

// records: the store's agents. → the clashing record, or null.
export function findClash(records, { name, fileId }) {
  return records.find((record) => key(record.draft.name) === key(name) || (fileId && fileIdOf(record) === fileId)) ?? null;
}

// "Ada" → "Ada" when free, else "Ada (2)", "Ada (3)"…
export function freeName(name, records) {
  const taken = new Set(records.map((record) => key(record.draft.name)));
  let next = name;
  for (let n = 2; taken.has(key(next)); n++) next = `${name} (${n})`;
  return next;
}
