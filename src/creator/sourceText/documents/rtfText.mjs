// An .rtf → plain text. A small tokenizer over control words, groups and
// text: groups that hold no body text (font table, pictures, headers) are
// skipped, \uN gives Unicode (then its \ucN fallback characters are
// skipped), \'hh is a Windows-1252 byte. Throws when it isn't RTF.

import { tidy } from "./plainText.mjs";

export class NotRtf extends Error {
  constructor() {
    super("doesn't start with {\\rtf");
    this.name = "NotRtf";
  }
}

const SKIPPED = new Set([
  "fonttbl", "colortbl", "stylesheet", "info", "pict", "header", "headerl", "headerr", "headerf",
  "footer", "footerl", "footerr", "footerf", "listtable", "listoverridetable", "rsidtbl", "generator",
  "themedata", "colorschememapping", "datastore", "latentstyles", "fldinst", "object", "xmlnstbl",
]);
const BREAKS = { par: "\n", line: "\n", sect: "\n", page: "\n", row: "\n", tab: "\t", cell: "\t" };
const SYMBOLS = { emdash: "—", endash: "–", bullet: "•", lquote: "‘", rquote: "’", ldblquote: "“", rdblquote: "”" };
const TOKEN = /\\([a-zA-Z]+)(-?\d+)? ?|\\'([0-9a-fA-F]{2})|\\([^a-zA-Z])|([{}])|[\r\n]+|([^\\{}\r\n]+)/g;
const cp1252 = new TextDecoder("windows-1252");

function controlWord(state, word, number, out) {
  if (SKIPPED.has(word)) state.skip = true;
  else if (word === "uc") state.uc = number ?? 1;
  else if (word === "u" && number !== undefined) {
    out.push(String.fromCharCode(number < 0 ? number + 65536 : number));
    state.fallback = state.uc;
  } else if (BREAKS[word]) out.push(BREAKS[word]);
  else if (SYMBOLS[word]) out.push(SYMBOLS[word]);
}

// Characters right after \uN are its fallback for old readers: drop `uc` of them.
function plain(state, text, out) {
  const dropped = Math.min(state.fallback, text.length);
  state.fallback -= dropped;
  out.push(text.slice(dropped));
}

function step(stack, match, out) {
  const [, word, number, hex, symbol, brace, text] = match;
  const state = stack.at(-1);
  if (brace === "{") return stack.push({ ...state, fallback: 0 });
  if (brace === "}") return stack.length > 1 && stack.pop();
  if (state.skip) return;
  if (word) return controlWord(state, word, number === undefined ? undefined : Number(number), out);
  if (hex) return plain(state, cp1252.decode(Buffer.from(hex, "hex")), out);
  if (symbol === "*") return (state.skip = true);
  if (symbol === "~") return plain(state, " ", out);
  if (symbol && "\\{}".includes(symbol)) return plain(state, symbol, out);
  if (text) plain(state, text, out);
}

export function rtfText(bytes) {
  const source = bytes.toString("latin1");
  if (!source.startsWith("{\\rtf")) throw new NotRtf();
  const stack = [{ skip: false, uc: 1, fallback: 0 }];
  const out = [];
  for (const match of source.matchAll(TOKEN)) step(stack, match, out);
  return tidy(out.join(""));
}
