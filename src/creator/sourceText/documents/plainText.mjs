// XML or HTML markup → plain text. One rule for every office format: the
// caller names its paragraph tags (they end in a blank line), its empty tags
// that stand for a character (a break, a tab) and the tags whose content is
// not text at all (deleted runs, scripts). Good enough for reading, not a
// full parser: the text goes to a model, not back into a document.

const ENTITIES = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " " };

const escapeName = (name) => name.replace(/[.:]/g, "\\$&");
const anyOf = (names) => names.map(escapeName).join("|");

export function decodeEntities(text) {
  return text.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (whole, code) => {
    if (code[0] !== "#") return ENTITIES[code.toLowerCase()] ?? whole;
    const point = code[1] === "x" || code[1] === "X" ? parseInt(code.slice(2), 16) : parseInt(code.slice(1), 10);
    return point > 0 && point <= 0x10ffff ? String.fromCodePoint(point) : whole;
  });
}

export function tidy(text) {
  return text
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n[ ]+/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function dropElements(markup, drop) {
  if (!drop.length) return markup;
  const names = anyOf(drop);
  const pair = new RegExp(`<(${names})(\\s[^>]*)?>[\\s\\S]*?</\\1\\s*>`, "gi");
  const lone = new RegExp(`<(${names})(\\s[^>]*)?/>`, "gi");
  return markup.replace(pair, "").replace(lone, "");
}

// `paragraphs`: tag names; `empties`: { tag: replacement }; `drop`: tag names.
export function markupText(markup, { paragraphs = [], empties = {}, drop = [] } = {}) {
  let text = dropElements(markup.replace(/<!--[\s\S]*?-->/g, ""), drop).replace(/\s+/g, " ");
  for (const [tag, stand] of Object.entries(empties)) {
    text = text.replace(new RegExp(`<${escapeName(tag)}(\\s[^>]*)?/?>`, "gi"), stand);
  }
  if (paragraphs.length) text = text.replace(new RegExp(`</(${anyOf(paragraphs)})\\s*>`, "gi"), "\n\n");
  return tidy(decodeEntities(text.replace(/<[^>]*>/g, "")));
}
