/* characters-mock.js (P11, FULL-UX 2.3): the face follows the trait. Each trait is 0..1 (0.5 = as it is)
 * and becomes a CSS filter and transform on the selected drawing and the big face, so it shows while the
 * hand moves and also in a still frame (Reduce Motion). Look only: the voice never changes.
 * Warmth: warmer colours. Edge: tighter spread, more contrast. Calm: dimmer, softer. Curiosity: wider, brighter.
 * Spec: Reports/full-ux-prototype-magic.md (P11). Tested in characters-mock.test.mjs. */
import { TRAITS } from './mock-data.js';

export const neutralTraits = () => Object.fromEntries(TRAITS.map(t => [t.key, 0.5]));

const r = x => Math.round(x * 100) / 100;
export function traitStyle(values = {}) {
  const d = k => (Number.isFinite(+values[k]) ? +values[k] : 0.5) - 0.5;   // -0.5..0.5
  const w = d('warmth'), e = d('edge'), c = d('calm'), q = d('curiosity');
  const f = [];
  if (w > 0) f.push(`sepia(${r(w * 1.2)})`);
  if (w) f.push(`hue-rotate(${r(-w * 50)}deg)`);
  if (e) f.push(`contrast(${r(1 + e * 0.8)})`);
  if (c || q) f.push(`brightness(${r(1 - c * 0.5 + q * 0.3)})`);
  if (q || c) f.push(`saturate(${r(1 + q * 0.8 - c * 0.6)})`);
  const s = r(1 - e * 0.24 + q * 0.24);
  return { filter: f.length ? f.join(' ') : 'none', transform: s === 1 ? 'none' : `scale(${s})` };
}

export const isNeutral = values => Object.values(values || {}).every(v => +v === 0.5);

export function applyTraits(el, values) {
  if (!el) return;
  const s = traitStyle(values);
  el.style.filter = s.filter === 'none' ? '' : s.filter;
  el.style.transform = s.transform === 'none' ? '' : s.transform;
}
