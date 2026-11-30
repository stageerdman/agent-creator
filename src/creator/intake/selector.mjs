// Which of the agent's files a Sketcher filter names: { types?, in? }, as both
// "rules" (rules.mjs) and "list" (sketcher/listFiles.mjs) write it.
// "types" are extensions or kinds (kinds.mjs); "in" is a file, a folder
// ("books/" or "books"), "/" for every file, or a list of them.

import { normalPath } from "../files.mjs";
import { extensionOf, kindOf } from "./kinds.mjs";

// The filter in its clean shape (a missing field stays undefined), or null
// when a field is given but names nothing.
export function cleanSelector({ types, in: places } = {}) {
  const cleanTypes = types === undefined ? undefined : listOf(types).map((type) => String(type).toLowerCase().replace(/^\./, ""));
  const cleanPlaces = places === undefined ? undefined : listOf(places).map((place) => normalPath(place).replace(/\/+$/, ""));
  if (cleanTypes?.length === 0 || cleanPlaces?.length === 0) return null;
  return { types: cleanTypes, in: cleanPlaces };
}

export function selects(file, { types, in: places }) {
  if (types && !types.some((type) => type === extensionOf(file.path) || type === kindOf(file.path))) return false;
  return !places || places.some((place) => isIn(file.path, place));
}

export const isIn = (path, place) => place === "" || path === place || path.startsWith(`${place}/`);

const listOf = (value) => (Array.isArray(value) ? value : [value]).filter((item) => typeof item === "string" && item.trim());
