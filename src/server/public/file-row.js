/* file-row.js: one file on the DNA tab (design/profile-dna-switch.md §2.3, §2.4). One row verb: Remove.
 * Remove → `Taking out…` → the Undo line in the same place (the name at 40 %, a state) → Undo puts it back,
 * lit once. A failed call puts the row back as it was, with one plain line. Nothing moves on Remove. */
export const FAILED = 'Couldn’t change it. Try again.';

/* Pure: the row's next state. rest → taking → removed → putting → rest. A failure goes back one step. */
const NEXT = {
  rest: { remove: 'taking' },
  taking: { ok: 'removed', fail: 'rest' },
  removed: { undo: 'putting' },
  putting: { ok: 'rest', fail: 'removed' },
};
export const nextState = (state, event) => (NEXT[state] && NEXT[state][event]) || state;

/* path: the file's key; name: what shows. where: 'Knowledge' or the agent's name, for the Undo line.
 * remove() / restore() → Promise; restore may resolve to { text }: 'ok', or why the file gave no text.
 * learn: putting back means learning again (RAG), so the row says Learning…. light(node): the one flash. */
/* words: the row's own words for another kind of row (the Folders rows, §T2 · D): { verb, verbLabel, taking,
 * out(result of remove) → the removed line, undoLabel, count (the note at rest), title (the name's tooltip) }. */
export function fileRow({ doc = document, path, name = path, where, remove, restore, learn = false, light = () => {}, words = {} }) {
  const el = (tag, cls, text) => { const e = doc.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  const w = { verb: 'Remove', verbLabel: 'Remove ' + name, taking: 'Taking out…', undoLabel: 'Undo taking out ' + name,
    out: () => ` taken out of ${where} · still on this Mac · `, count: '', title: '', ...words };
  const li = el('li', 'file-row'); li.setAttribute('data-path', path);
  let state = 'rest', note = '', err = false, btn = null, label = null, removed = null;

  const verb = (text, aria, kind) => { const b = el('button', 'row-verb', text); b.type = 'button'; b.setAttribute('aria-label', aria); b.addEventListener('click', () => act(kind)); return b; };
  let run = null;   // a workflow run's view of the row (run-view.js): its nodes after the name, Remove hidden
  const drawRun = () => {
    label = el('span', 'row-name', name); btn = null;
    if (run.out) label.classList.add('out');
    li.setAttribute('data-run', run.mark || 'on');
    li.classList.toggle('problem', !!run.group);
    if (run.group) { li.setAttribute('role', 'group'); li.setAttribute('aria-label', run.group); } else { li.removeAttribute('role'); li.removeAttribute('aria-label'); }
    li.replaceChildren(label, ...run.nodes);
  };
  const draw = () => {
    if (run) return drawRun();
    ['data-run', 'role', 'aria-label'].forEach(a => li.removeAttribute(a)); li.classList.remove('problem');
    li.setAttribute('data-state', state);
    label = el('span', 'row-name', name); btn = null;
    if (w.title) label.setAttribute('title', w.title);
    const line = text => { const s = el('span', 'row-note' + (err ? ' err' : ''), text); if (err) s.setAttribute('role', 'alert'); return s; };
    if (state === 'rest') { btn = verb(w.verb, w.verbLabel, 'remove'); li.replaceChildren(label, ...(w.count ? [el('span', 'row-note', w.count)] : []), ...(note ? [line(note)] : []), btn); }
    else if (state === 'taking') li.replaceChildren(label, el('span', 'row-note', w.taking));
    else if (state === 'putting') li.replaceChildren(label, el('span', 'row-note', learn ? 'Learning…' : 'Putting back…'));
    else { label.classList.add('out'); btn = verb('Undo', w.undoLabel, 'undo');
      li.replaceChildren(label, el('span', 'row-note', w.out(removed)), btn, ...(note ? [line(' ' + note)] : [])); }
  };
  const go = (event, text = '', bad = false) => { state = nextState(state, event); note = text; err = bad; draw(); };
  const focus = () => { if (btn && btn.focus) btn.focus(); };
  const flash = () => light(label);
  const learned = r => { const t = r && r.text; go('ok', t && t !== 'ok' ? 'gave no text' : ''); if (!note) flash(); };
  async function act(kind) {
    if (state !== (kind === 'remove' ? 'rest' : 'removed')) return;
    go(kind);
    try { const r = await (kind === 'remove' ? remove() : restore()); if (kind === 'remove') { removed = r; go('ok'); } else learned(r); }
    catch { go('fail', FAILED, true); }
    focus();
  }
  draw();
  return {
    li, path,
    get state() { return state; },
    /* A file just added: it starts at Learning…, then lights once (or says it gave no text). A failure takes it off. */
    async add(job) {
      state = 'putting'; draw();
      try { learned(await job()); return true; } catch { li.remove && li.remove(); return false; }
    },
    light: flash,
    focus,
    /* A run's state in place of the row's own: nodes go after the name, Remove is hidden. null: back to the row.
     * o: { mark: 'doubt' | 'fail' (the dot), out (name at 40 %), group (a problem row: role=group with this label) }. */
    show(nodes, o = {}) { run = nodes ? { nodes, ...o } : null; draw(); },
    get name() { return name; },
  };
}
