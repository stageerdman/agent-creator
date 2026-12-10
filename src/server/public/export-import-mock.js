/* export-import-mock.js (P6): what an agent file would hold. No file is made, nothing downloads, nothing is
 * read from disk and no API is called: the agent file standard isn't here yet. Share (share-view.js) and
 * Import (the home) both list the same "Travels" manifest from here.
 * Spec: Reports/full-ux-prototype-roadmap.md 3.1-3.5, magic report (P6).
 * Tested in share-view.test.mjs and export-import-mock.test.mjs. */
import { previewMark } from './mock-data.js';

/* A steady made-up size for a file the page knows no size for (same name → same size). */
export function mockSize(name) {
  let h = 2166136261; for (const c of String(name)) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return 8000 + ((h >>> 0) % 2400000);
}

export function formatSize(bytes) {
  const b = Math.max(0, +bytes || 0);
  if (b < 1000) return b + ' B';
  if (b < 1e6) return Math.round(b / 1000) + ' KB';
  if (b < 1e9) return (b / 1e6).toFixed(1).replace(/\.0$/, '') + ' MB';
  return (b / 1e9).toFixed(1).replace(/\.0$/, '') + ' GB';
}

const live = l => (l || []).filter(f => f && f.name && f.state !== 'removed');

/* What travels: the parts, then every file (Made from and RAG) with its size, and the total.
 * Skills is listed only when the agent has skills (the same rule as DNA). */
export function travels(a, skills = []) {
  const seen = new Set(), files = [];
  for (const f of [...live(a && a.dna), ...live(a && a.knowledge)]) if (!seen.has(f.name)) {
    seen.add(f.name); files.push({ name: f.name, size: Number.isFinite(+f.sizeBytes) && +f.sizeBytes > 0 ? +f.sizeBytes : mockSize(f.name) });
  }
  return { parts: ['Name', 'Soul', 'Instructions', ...((skills || []).length ? ['Skills'] : [])], files, total: files.reduce((s, f) => s + f.size, 0) };
}

/* What stays here: exactly these three. */
export const STAYS = ['Capability map', 'Quality report', 'Talks'];

export const wouldBeMade = (name, total) => `Would be made: ${name}.agent · ${formatSize(total)}`;

/* A Travels list (Share and Import): each row a lit dot, its words and, for a file, its size. */
export function manifestList(doc, { parts = [], files = [] }, dim = false) {
  const ul = doc.createElement('ul'); ul.className = 'manifest';
  const row = (text, size) => { const li = doc.createElement('li'); const left = doc.createElement('span');
    left.style.display = 'flex'; left.style.alignItems = 'center'; left.style.gap = '8px';
    const dot = doc.createElement('span'); dot.className = dim ? 'dot dim' : 'dot'; dot.setAttribute('aria-hidden', 'true');
    left.append(dot, doc.createTextNode(text)); li.append(left);
    if (size != null) { const s = doc.createElement('span'); s.className = 'size'; s.textContent = formatSize(size); li.append(s); }
    ul.append(li); };
  for (const p of parts) row(p);
  for (const f of files) row(f.name, f.size);
  return ul;
}

export const wouldBeAdded = (name, copy = false) => `Would be added as ${name}${copy ? ' (2)' : ''} · new here`;
export const BROKEN = 'This file is from an older version and can’t be read.';

/* FULL-UX 3.4-3.5 Import, on the home: one quiet line at the end of the list opens the panel in its place.
 * Three sample files (the mock reads no real file). Valid: face, name, soul, Travels, Add to agents.
 * Name clash: the same with Keep both or Cancel (never a silent overwrite). Broken: one plain reason and Back.
 * Adding only shows "Would be added as …"; the list never changes. Esc closes; focus goes back to the line. */
export function mountImport({ doc = document, button, host, hide = [], samples = [], createDna = null, reduced = false,
  raf = globalThis.requestAnimationFrame } = {}) {
  let panel = null, onKey = null, face = null, last = 0, was = [];
  const el = (tag, cls, text) => { const e = doc.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  const act = (text, main, fn) => { const b = el('button', main ? 'act main' : 'act', text); b.type = 'button'; b.addEventListener('click', fn); return b; };
  const loop = t => { if (!face || !raf) return; const dt = last ? Math.min(.05, (t - last) / 1000) : 1 / 60; last = t;
    face.draw(t, dt, reduced); raf(loop); };
  const asFiles = fs => fs.map((f, i) => ({ id: f.name, name: f.name, sizeBytes: f.sizeBytes, addedAt: new Date(Date.UTC(2026, 0, 1, 0, 0, i)).toISOString() }));

  let body = null;
  function show(nodes, focus) { face = null; body.textContent = ''; body.append(...nodes); if (focus) focus.focus(); }

  function pickList() {
    const ul = el('ul', 'samples'); let first = null;
    for (const s of samples) { const li = el('li'); const b = act(s.file, false, () => outcome(s)); first = first || b; li.append(b); ul.append(li); }
    show([el('h3', null, 'Pick a sample file'), ul], first);
  }

  function outcome(s) {
    if (s.broken) { const back = act('Back', true, pickList);
      const actions = el('div', 'actions'); actions.append(back);
      return show([el('p', 'reason', BROKEN), actions], back); }
    const m = travels({ dna: s.files }, s.skills);
    const who = el('div', 'who'); const cv = el('canvas'); cv.width = cv.height = 72; cv.setAttribute('aria-hidden', 'true');
    const words = el('div'); words.append(el('p', 'name', s.name), el('p', 'soul', s.soul)); who.append(cv, words);
    const go = el('div', 'travels'); go.append(el('h3', null, 'Travels'), manifestList(doc, m), el('p', 'total', 'Total · ' + formatSize(m.total)));
    const result = el('p', 'result'); result.hidden = true; result.setAttribute('role', 'status');
    const say = copy => () => { result.textContent = wouldBeAdded(s.name, copy); result.hidden = false; };
    const actions = el('div', 'actions'), nodes = [who, go];
    let main;
    if (s.id === 'clash') {
      nodes.push(el('p', 'note', `You already have an agent called ${s.name}.`));
      main = act('Keep both', true, say(true)); actions.append(main, act('Cancel', false, pickList));
    } else { main = act('Add to agents', true, say(false)); actions.append(main, act('Back', false, pickList)); }
    nodes.push(actions, result);
    show(nodes, main);
    if (createDna) {
      const seed = s.look && s.look.seed;   // the face the agent shows after import; the name only as fallback
      face = createDna(cv, { seed, name: s.name, files: reduced ? asFiles(s.files) : [] });
      if (!reduced) face.setFiles(asFiles(s.files));
      last = 0; if (raf) raf(loop);
    }
  }

  function open() {
    if (panel) return;
    panel = el('section', 'panel'); panel.id = 'import-panel'; panel.setAttribute('aria-label', 'Import an agent file');
    body = el('div');
    const foot = el('div', 'actions'); foot.append(act('Close', false, close));
    panel.append(el('h2', null, 'Import an agent file'), previewMark(doc, 'sample files, nothing is read yet'), body, foot);
    was = [button, ...hide].map(n => [n, n.hidden]); for (const [n] of was) n.hidden = true;
    host.append(panel);
    onKey = e => { if (e.key === 'Escape') close(); };
    doc.addEventListener('keydown', onKey);
    pickList();
  }
  /* { focus: false }: closed because you went on elsewhere (typing in the search); focus stays where you are. */
  function close({ focus = true } = {}) {
    if (!panel) return;
    panel.remove(); panel = null; face = null;
    doc.removeEventListener('keydown', onKey); onKey = null;
    for (const [n, h] of was) n.hidden = h;
    if (focus) button.focus();
  }
  button.addEventListener('click', () => (panel ? close() : open()));
  return { open, close, isOpen: () => !!panel };
}
