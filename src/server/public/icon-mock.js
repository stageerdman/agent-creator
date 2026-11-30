/* icon-mock.js (P7, FULL-UX 2.2): new sittings of the same face. "Draw three more" gives three fresh
 * drawings from the agent's own files: each is a createDna seeded "Name#n" that starts empty and gets the
 * files through setFiles, so its dots land one by one, 120 ms apart left to right. Reduce Motion: lit at once.
 * Nothing is kept (no backend yet). Spec: Reports/full-ux-prototype-magic.md (P7). Tested in identity-view.test.mjs. */

export const STAGGER = 120;

/* The three seed names for a round: round 0 → Name#1..#3, round 1 → Name#4..#6. */
export const sittings = (name, round = 0) => [1, 2, 3].map(k => name + '#' + (round * 3 + k));

/* One drawing on a canvas. Returns the createDna logo. later(fn, ms) defaults to setTimeout. */
export function drawSitting(createDna, canvas, { seed, files = [], reduced = false, index = 0, later = setTimeout } = {}) {
  if (reduced) return createDna(canvas, { name: seed, files });
  const logo = createDna(canvas, { name: seed, files: [] });
  later(() => logo.setFiles(files), index * STAGGER);
  return logo;
}
