/* new-agent.js: the arc after Create on /new (updates/2026-11-30 CREATING-A-SOUL, 02-merlin-magic.md).
   M1 the name lights once · M2 Create: panel steps aside, the face flashes, then the hand-over to
   /agents/:id · W4 unsent Sketcher words are kept for Edit. Pure rules, tested in new-agent.test.mjs;
   left-side.js calls them where the name changes and where the save answers ok.
   Eraser's fixes (04-eraser-review.md): E1 a hand rename never lights · E2 one flash per moment. */

export const PANEL_AT = 400;        // ms after an ok save: the panel steps aside (time to read the line)
export const FACE_AT = 620;         // the face flashes once, where the eye lands (after the 220 ms slide)
export const HAND_AT = 1700;        // the page changes (the flash has faded: 620 + 1020)
export const HAND_AT_STILL = 1200;  // Reduce Motion: nothing to watch, only the line to read
export const LIT_MS = 1020;         // word-lit: the firefly flash on a word (CSS .lit)

/* The plan for one ok save. face: null under Reduce Motion (notice() skips it anyway). */
export const afterCreate = reduced => ({ panel: PANEL_AT, face: reduced ? null : FACE_AT, go: reduced ? HAND_AT_STILL : HAND_AT });

/* Where the hand-over goes: the agent's own page. */
export const agentHref = id => '/agents/' + encodeURIComponent(id);

/* Runs the plan with the page's own pieces. Only ever called from the Create click's ok answer, so a
   load (or a reload mid-moment) never starts it: the timers die with the page. → cancel(). */
export function handOver({ id, reduced = false, later, closePanel, notice, go }) {
  const p = afterCreate(reduced);
  later(closePanel, p.panel);
  if (p.face != null) later(notice, p.face);
  later(() => go(agentHref(id)), p.go);
  return p;
}

/* M1. The name lights once per agent: from empty/Untitled to a real name, during a Sketcher turn,
   never while the name is being edited. A visit that starts with a real name only remembers. */
const real = n => { const s = String(n || '').trim(); return !!s && s !== 'Untitled'; };
export function nameArrives(store, id, { before, after, viaTurn = false, focused = false, atStart = false } = {}) {
  const key = 'left.named.' + id;
  if (!id || !real(after) || store[key] === '1') return false;
  if (atStart) { store[key] = '1'; return false; }
  if (real(before) || !viaTurn || focused) return false;
  store[key] = '1';
  return true;
}

/* E1. A hand rename to a real name uses up the moment, with no light: only a name that came from
   Sketcher can ever light. → true when it was a real name (left-side then keeps its own name in step). */
export function nameTyped(store, id, name) {
  if (!id || !real(name)) return false;
  store['left.named.' + id] = '1';
  return true;
}

/* E2. One moment, one flash: once the hand-over starts, no other flash plays on /new (a whole mark
   or a look-back that falls in the settle only remembers). begin() at the ok save; a load ends it. */
export function oneMoment() {
  let on = false;
  return { begin() { on = true; }, end() { on = false; }, quiet: () => on };
}

/* Light a word once: the class goes on animationend (or after LIT_MS), so it can't replay. */
export function lightOnce(el, { reduced = false, win = el && el.ownerDocument && el.ownerDocument.defaultView } = {}) {
  if (!el || reduced) return false;
  el.classList.remove('lit'); void el.offsetWidth; el.classList.add('lit');
  const off = () => el.classList.remove('lit');
  el.addEventListener('animationend', off, { once: true });
  if (win && win.setTimeout) win.setTimeout(off, LIT_MS + 80);
  return true;
}

/* W4. Words still in the Sketcher box at Create are kept on this Mac and come back on Edit. */
const unsentKey = id => 'left.unsent.' + id;
export function keepUnsent(store, id, text) {
  const t = String(text || '');
  if (t.trim()) store[unsentKey(id)] = t; else delete store[unsentKey(id)];
}
export function takeUnsent(store, id) {
  const t = store[unsentKey(id)];
  delete store[unsentKey(id)];
  return typeof t === 'string' && t.trim() ? t : '';
}
