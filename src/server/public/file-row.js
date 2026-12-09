/* file-row.js: one file on the DNA tab (design/profile-dna-switch.md §2.3, §2.4). One row verb: Remove.
 * Remove → `Taking out…` → the Undo line in the same place (the name at 40 %, a state) → Undo puts it back,
 * lit once. A failed call puts the row back as it was, with one plain line. Nothing moves on Remove. */
import { WHY, whyOf } from './run-model.js';

export const FAILED ='Couldn’t change it. Try again.';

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
  let state = 'rest', note = '', err = false, btn = null, label = null, removed = null, noText = false;
  let folder = '';   // G22: shown in quiet text after the name only when another row has the same name
  const named = () => { label = el('span', 'row-name', name); return folder ? [label, el('span', 'row-note row-folder', folder)] : [label]; };

  const verb = (text, aria, kind) => { const b = el('button', 'row-verb', text); b.type = 'button'; b.setAttribute('aria-label', aria); b.addEventListener('click', () => act(kind)); return b; };
  let run = null;   // a workflow run's view of the row (run-view.js): its nodes after the name, Remove hidden
  const drawRun = () => {
    const head = named(); btn = null;
    if (run.out) label.classList.add('out');
    li.setAttribute('data-run', run.mark || 'on');
    li.classList.toggle('problem', !!run.group);
    if (run.group) { li.setAttribute('role', 'group'); li.setAttribute('aria-label', run.group); } else { li.removeAttribute('role'); li.removeAttribute('aria-label'); }
    li.replaceChildren(...head, ...run.nodes);
  };
  const draw = () => {
    if (run) return drawRun();
    ['data-run', 'role', 'aria-label'].forEach(a => li.removeAttribute(a)); li.classList.remove('problem');
    li.setAttribute('data-state', state);
    const quiet = noText && state === 'rest' && note;
    if (quiet) li.setAttribute('data-run', 'fail');   // the fail dot, as on a run's row
    const head = named(); btn = null;
    if (w.title) label.setAttribute('title', w.title);
    const line = text => { const s = el('span', 'row-note' + (err ? ' err' : '') + (quiet ? ' strong' : ''), text); if (err) s.setAttribute('role', 'alert'); return s; };
    if (state === 'rest') { btn = verb(w.verb, w.verbLabel, 'remove'); li.replaceChildren(...head, ...(w.count ? [el('span', 'row-note', w.count)] : []), ...(note ? [line(note)] : []), btn); }
    else if (state === 'taking') li.replaceChildren(...head, el('span', 'row-note', w.taking));
    else if (state === 'putting') li.replaceChildren(...head, el('span', 'row-note', learn ? 'Learning…' : 'Putting back…'));
    else { label.classList.add('out'); btn = verb('Undo', w.undoLabel, 'undo');
      li.replaceChildren(...head, el('span', 'row-note', w.out(removed)), btn, ...(note ? [line(' ' + note)] : [])); }
  };
  const go = (event, text = '', bad = false) => { state = nextState(state, event); note = text; err = bad; if (event !== 'ok') noText = false; draw(); };
  const focus = () => { if (btn && btn.focus) btn.focus(); };
  const flash = () => light(label);
  /* D4: no text → `No text · [why]` with the fail dot. t is a reason key (whyOf's words) or already a plain line. */
  const learned = r => {
    const t = r && (r.reason || r.text);
    noText = !!t && t !== 'ok';
    go('ok', noText ? 'No text · ' + (WHY[t] || !/\s/.test(t) ? whyOf(t, path) : t) : '');
    if (!note) flash();
  };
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
    /* G22: the folder in quiet text after the name ('' hides it). */
    set folder(text) { text = text || ''; if (text === folder) return; folder = text; draw(); },
    get folder() { return folder; },
  };
}
