// The parts of an agent's instructions and who wrote each one
// (design/profile-dna-switch.md 2.3): one part per non-empty line,
// { text, files, by }. Never a guessed link:
// - a line the user typed (handLines, or a line of system-prompt.md that the
//   draft doesn't have) → by "hand", no files;
// - a line the persona build wrote → by "sketcher", the files it read;
// - any other line → by "sketcher" without files ("Written in chat"), but only
//   once a persona build was recorded; before that nothing is known (no `by`).

const linesOf = (text = "") => String(text).split("\n").map((line) => line.trim()).filter(Boolean);

// `from`: { files, lines } saved by the persona build (record.instructionsFrom).
export function instructionParts({ text = "", draft = "", handLines = [], from = null } = {}) {
  const hand = new Set(handLines);
  const drafted = new Set(linesOf(draft));
  const built = new Set(from?.lines ?? []);
  const files = from?.files ?? [];
  return linesOf(text).map((line) => {
    if (hand.has(line) || !drafted.has(line)) return { text: line, files: [], by: "hand" };
    if (built.has(line) && files.length) return { text: line, files: [...files], by: "sketcher" };
    return from ? { text: line, files: [], by: "sketcher" } : { text: line, files: [] };
  });
}

// What the persona build saves when it wrote the instructions.
export const instructionsFrom = (instructions, files) => ({ files: [...files], lines: linesOf(instructions) });
