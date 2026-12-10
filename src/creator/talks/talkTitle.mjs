// Pure rules for a talk's title and its search hit (FULL-UX 4.1-4.3).

export const TITLE_MAX = 80;
const TITLE_WORDS = 5;

// The first thing the user said, cut to five words; nothing said yet → "Today".
export function autoTitle(lines = []) {
  const first = lines.find((line) => line.who === "you" && line.text?.trim());
  if (!first) return "Today";
  const words = first.text.trim().split(/\s+/);
  return words.length > TITLE_WORDS ? `${words.slice(0, TITLE_WORDS).join(" ")}…` : words.join(" ");
}

export const LAST_MAX = 160;

// The last thing said, for the history list: { who, text } with the text
// on one line and cut to LAST_MAX; null when nothing was said yet.
export function lastLineOf(lines = []) {
  const last = lines.findLast((line) => line.text?.trim());
  if (!last) return null;
  const text = last.text.trim().replace(/\s+/g, " ");
  return { who: last.who, text: text.length > LAST_MAX ? `${text.slice(0, LAST_MAX - 1)}…` : text };
}

// A hand-given title, trimmed and capped; "" means "back to the automatic one".
export const cleanTitle = (title) => String(title ?? "").trim().replace(/\s+/g, " ").slice(0, TITLE_MAX);

// Does the talk match `query` (case-insensitive)? → { line } with the first
// matching line (null when only the title matched), or null for no match.
export function findIn({ title }, lines, query) {
  const needle = query.trim().toLowerCase();
  if (!needle) return { line: null };
  const line = lines.find((l) => l.text?.toLowerCase().includes(needle)) ?? null;
  if (line) return { line: { who: line.who, text: line.text } };
  return title.toLowerCase().includes(needle) ? { line: null } : null;
}
