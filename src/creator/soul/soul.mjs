// The persona's core ideas, the soul's bright stars (Reports/character-photo-spec.md
// §4): one per mental model, one per value it pursues. Read from the
// instruction parts (instructionParts.mjs), never guessed.
//
// Idea: { text, files: [], by? }. `files` stays empty until the persona build
// tags each idea with its own sources (P11.3): the build's file list belongs
// to all its lines, so linking it to one idea would mislead (S29c).
// `by` is the part's author; "hand" is an idea the user wrote (S29d).

const MODELS = /^##\s+Core Mental Models\b/i;
const VALUES = /^##\s+Values\b/i;
const PURSUE = /^\*\*What I pursue\*\*:?\s*/i;
// A paragraph ends at the next bold label, heading or list item.
const ENDS_PARAGRAPH = /^(\*\*|#|- )/;

const ideaOf = (text, by) => ({ text, files: [], ...(by && { by }) });
const modelName = (line) => line.replace(/^###\s+/, "").replace(/^Model\s+\d+\s*[:.–—-]\s*/i, "").trim();

// Sentences of a paragraph, each with the author of the part it starts in.
function sentencesOf(parts) {
  const sentences = [];
  let open = null;
  for (const { text, by } of parts) {
    for (const piece of text.split(/(?<=[.!?])\s+/)) {
      if (!open) open = { text: piece, by };
      else open.text += ` ${piece}`;
      if (/[.!?]$/.test(piece)) { sentences.push(open); open = null; }
    }
  }
  if (open) sentences.push(open);
  return sentences.map(({ text, by }) => ideaOf(text.trim(), by)).filter((idea) => idea.text);
}

// The "What I pursue" paragraph's parts, its label taken off.
function pursuedParts(parts, start) {
  const found = [{ ...parts[start], text: parts[start].text.replace(PURSUE, "") }];
  for (const part of parts.slice(start + 1)) {
    if (ENDS_PARAGRAPH.test(part.text)) break;
    found.push(part);
  }
  return found;
}

// [{ text, files, by? }] (instructionParts) → the ideas, in persona order.
export function ideasOf(parts = []) {
  const ideas = [];
  let section = "";
  parts.forEach((part, at) => {
    if (/^##\s/.test(part.text)) section = part.text;
    else if (MODELS.test(section) && /^###\s/.test(part.text)) ideas.push(ideaOf(modelName(part.text), part.by));
    else if (VALUES.test(section) && PURSUE.test(part.text)) ideas.push(...sentencesOf(pursuedParts(parts, at)));
  });
  return ideas;
}
