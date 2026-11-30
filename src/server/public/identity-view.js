/* identity-view.js (FULL-UX 2.1-2.4): the face opens its own look. The big face on the agent page is the
 * one way in (a button: click, Enter or Space). The panel opens in place of the views: the current face first
 * and selected, three new sittings (P7, icon-mock.js), Traits (P11, characters-mock.js), one plain line, Close.
 * Esc or Close closes it and gives focus back to the face; if the look changed, the face flashes once
 * (notice). Reopening starts from the face as it shows now (its seed first, the sliders where they were).
 * Opening it closes Share (one-panel.js). Nothing is kept: a reload shows the agent as it is. Preview mark "not kept".
 * Spec: design/full-ux-build-plan.md, Reports/full-ux-prototype-magic.md. Tested in identity-view.test.mjs. */
import { previewMark, TRAITS } from './mock-data.js';
import { sittings, drawSitting } from './icon-mock.js';
import { neutralTraits, applyTraits, isNeutral } from './characters-mock.js';
import { claimPanel, releasePanel } from './one-panel.js';

const CROSSFADE = 200;

/* face: canvas#logo; header: where the panel goes after; views: hidden while open.
 * onPick(seedName) redraws the big face with that seed (lit at rest); onChanged() runs once on close after a change. */
export function mountIdentity({ doc = document, face, header, views, name, files = [], createDna, reduced = false,
  onPick = () => {}, onChanged = () => {}, raf = globalThis.requestAnimationFrame, later = setTimeout } = {}) {
  const label = () => `Change ${name()}’s look`;
  face.removeAttribute('aria-hidden');
  face.setAttribute('tabindex', '0'); face.setAttribute('role', 'button');
  face.setAttribute('aria-label', label()); face.setAttribute('title', label());
  face.classList.add('can-open');

  // shown: the seed the big face shows now; traits: what it wears now. Both outlive the panel, so a reopen
  // starts from the face as it is (E1). A rename redraws the face from the new name, so shown follows it.
  let panel = null, looks = [], picked = 0, current = name(), shown = current, round = 0, traits = neutralTraits(), changed = false, viewsWere = false, onKey = null;
  /* Three new sittings for this round, never the seed already on show. */
  const fresh = () => { const out = []; while (out.length < 3) { for (const s of sittings(current, round)) if (s !== shown && out.length < 3) out.push(s); if (out.length < 3) round++; } return out; };

  let last = 0;
  const loop = t => { if (!panel || !raf) return; const dt = last ? Math.min(.05, (t - last) / 1000) : 1 / 60; last = t;
    for (const l of looks) if (l.logo) l.logo.draw(t, dt, reduced); raf(loop); };

  function pressed() { looks.forEach((l, i) => l.btn.setAttribute('aria-pressed', String(i === picked))); }
  function draw(slot, seed, i) {
    slot.seed = seed;
    slot.logo = i === 0 ? createDna(slot.canvas, { name: seed, files })   // the face as it is: lit at rest
      : drawSitting(createDna, slot.canvas, { seed, files, reduced, index: i - 1, later });
  }
  function pick(i) {
    if (i === picked) return;
    applyTraits(looks[picked].canvas, neutralTraits());
    picked = i; pressed(); applyTraits(looks[picked].canvas, traits);
    changed = true;
    const seed = looks[i].seed; shown = seed;
    if (reduced) { onPick(seed); return; }
    face.style.opacity = '0';   // CSS fades it (100 ms out, 100 ms back in with the new seed)
    later(() => { onPick(seed); face.style.opacity = ''; }, CROSSFADE / 2);
  }
  function more() {
    round++;
    const seeds = fresh(); let k = 0;
    looks.forEach((l, i) => { if (i && i !== picked) draw(l, seeds[k++], i); });
  }

  function open() {
    if (panel) return;
    claimPanel(doc, close);   // E2: Share (or any other panel) closes first
    const n = name(); if (n !== current) shown = n;
    current = n; round = 0; picked = 0; changed = false;
    panel = doc.createElement('section'); panel.id = 'identity'; panel.className = 'panel';
    panel.setAttribute('aria-label', `${n}’s look`);
    const h = doc.createElement('h2'); h.textContent = `${n}’s look`;
    const row = doc.createElement('div'); row.className = 'looks'; row.setAttribute('role', 'group'); row.setAttribute('aria-label', 'Looks');
    const seeds = [shown, ...fresh()];
    looks = seeds.map((seed, i) => {
      const btn = doc.createElement('button'); btn.type = 'button'; btn.className = 'look';
      btn.setAttribute('aria-label', i ? `Look ${i + 1}` : 'Look 1, as it is');
      const canvas = doc.createElement('canvas'); canvas.width = 124; canvas.height = 124; canvas.setAttribute('aria-hidden', 'true');
      btn.append(canvas); row.append(btn);
      const slot = { btn, canvas, seed, logo: null };
      btn.addEventListener('click', () => pick(looks.indexOf(slot)));
      return slot;
    });
    looks.forEach((l, i) => draw(l, l.seed, i)); pressed(); applyTraits(looks[0].canvas, traits);
    const again = doc.createElement('button'); again.type = 'button'; again.className = 'act'; again.textContent = 'Draw three more';
    again.addEventListener('click', more);
    const h3 = doc.createElement('h3'); h3.textContent = 'Traits';
    const grid = doc.createElement('div'); grid.className = 'traits';
    for (const t of TRAITS) {
      const lab = doc.createElement('label'); lab.setAttribute('for', 'trait-' + t.key); lab.textContent = t.label;
      const input = doc.createElement('input'); input.type = 'range'; input.id = 'trait-' + t.key;
      input.setAttribute('type', 'range'); input.setAttribute('min', '0'); input.setAttribute('max', '1'); input.setAttribute('step', '0.01');
      input.value = String(traits[t.key]); input.setAttribute('data-trait', t.key);
      input.addEventListener('input', () => { traits[t.key] = +input.value; if (!isNeutral(traits)) changed = true;
        applyTraits(face, traits); applyTraits(looks[picked].canvas, traits); });
      grid.append(lab, input);
    }
    const note = doc.createElement('p'); note.className = 'note';
    note.textContent = `Changes the look only. To change how ${n} talks, use the Sketcher.`;
    const actions = doc.createElement('div'); actions.className = 'actions';
    const done = doc.createElement('button'); done.type = 'button'; done.className = 'act main'; done.textContent = 'Close';
    done.addEventListener('click', close); actions.append(done);
    panel.append(h, previewMark(doc, 'not kept'), row, again, h3, grid, note, actions);
    viewsWere = views ? views.hidden : false; if (views) views.hidden = true;
    header.after(panel);
    onKey = e => { if (e.key === 'Escape') { e.preventDefault && e.preventDefault(); close(); } };
    doc.addEventListener('keydown', onKey);
    looks[0].btn.focus();
    last = 0; if (raf) raf(loop);
  }

  function close() {
    if (!panel) return;
    panel.remove(); panel = null; looks = []; releasePanel(doc, close);
    doc.removeEventListener('keydown', onKey); onKey = null;
    if (views) views.hidden = viewsWere;
    face.setAttribute('aria-label', label()); face.setAttribute('title', label());
    face.focus();
    if (changed) onChanged();
  }

  face.addEventListener('click', open);
  face.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault && e.preventDefault(); open(); } });
  return { open, close, isOpen: () => !!panel };
}
