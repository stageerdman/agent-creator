// Parakeet's progress bar → how far the file is. Its bar ends each frame with
// ` NN%` then the elapsed time, and the file name comes before it, so the last
// percent in a chunk is the bar's own: the share of the whole batch done
// (parakeetRun.mjs turns it into a file and how far it is).

const PERCENT = /(\d{1,3})%/g;

// → 0..1 from the last ` NN%` in the text, or null when it has none.
export function progressFrom(text) {
  const matches = [...String(text).matchAll(PERCENT)];
  if (!matches.length) return null;
  const percent = Number(matches.at(-1)[1]);
  return percent <= 100 ? percent / 100 : null;
}

// Long output keeps its start (model and setup errors) and its end (the
// file's error), dropping the progress frames in between.
export function keepEnds(text, { head = 16_384, tail = 49_152 } = {}) {
  if (text.length <= head + tail) return text;
  return text.slice(0, head) + text.slice(-tail);
}
