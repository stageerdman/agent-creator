/* know-view.js: Know (FULL-UX 1.1). On the Profile, a line that changed row since the last visit says
 * where it came from ("· was Not trained for", "· new") and blinks once. The next visit shows it plain.
 * It wraps capability-view's host, so the map, its chips and the level menu stay exactly as they are.
 * Spec: design/full-ux-build-plan.md § Know, Reports/full-ux-prototype-magic.md. Tested in know-view.test.mjs. */

export const MAX_BLINKS = 6, STEP_MS = 90;

/* The lines shown in host: [{ text, level }] (level = the row's label). Lines the user moved ("yours") are
 * left out: they moved by hand, not because the agent learned something. */
export function readShown(host) {
  const out = [];
  for (const row of host.querySelectorAll('.levels .row')) {
    const dt = row.querySelector('dt'), level = dt ? dt.textContent.trim() : '';
    for (const b of row.querySelectorAll('.chip[data-text]')) {
      const li = b.parentNode;
      if (li && li.querySelector && li.querySelector('.yours')) continue;
      out.push({ text: b.getAttribute('data-text'), level });
    }
  }
  return out;
}

/* prev, cur: [{ text, level }]. → { text: 'was Good at' | 'new' } for each line that moved or came in.
 * No prev (first visit) → nothing is marked. */
export function diffMarks(prev, cur) {
  const marks = {};
  if (!prev || !prev.length) return marks;
  const was = new Map(prev.map(l => [l.text, l.level]));
  for (const l of cur) {
    if (!was.has(l.text)) marks[l.text] = 'new';
    else if (was.get(l.text) !== l.level) marks[l.text] = 'was ' + was.get(l.text);
  }
  return marks;
}

const readStore = (store, key) => { try { const v = JSON.parse(store[key] || '[]'); return Array.isArray(v) ? v : []; } catch { return []; } };

/* A host for mountCapabilities that calls through to the real one, then marks what moved.
 * store[key] keeps the lines last seen (JSON). reduced: no blink, the moved lines just stay lit.
 * lead: an optional node kept first (the demo's preview mark). */
export function knowHost({ doc, host, store, key, reduced = false, lead = null }) {
  const prev = readStore(store, key);
  let blinked = false;
  const mark = () => {
    const cur = readShown(host);
    const marks = diffMarks(prev, cur);
    let k = 0;
    for (const b of host.querySelectorAll('.chip[data-text]')) {
      const m = marks[b.getAttribute('data-text')]; if (!m) continue;
      const s = doc.createElement('span'); s.className = 'moved-mark'; s.textContent = ' · ' + m;
      b.after(s);
      if (reduced) b.classList.add('moved', 'still');
      else if (!blinked && k < MAX_BLINKS) { b.classList.add('moved'); b.style.animationDelay = (k * STEP_MS) + 'ms'; }
      k++;
    }
    if (k) blinked = true;   // the blink plays once per visit; the words stay
    if (cur.length && !host.querySelector('.building')) store[key] = JSON.stringify(cur);
  };
  return {
    replaceChildren: (...nodes) => { host.replaceChildren(...(lead ? [lead] : []), ...nodes); mark(); },
    querySelectorAll: s => host.querySelectorAll(s),
    querySelector: s => host.querySelector(s),
  };
}
