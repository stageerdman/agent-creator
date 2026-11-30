/* run-card.js: the run card in the Sketcher log on /new (G1, §2.2). One card per agent; later drops join it.
 * Its line is run-view's status line (running, waiting, gate, paused, done; empty = no card). Only problem
 * rows are drawn, and only at the gate: Sketcher doesn't talk about a file until it has text. */
import { mountRun } from './run-view.js';
import { fileRow } from './file-row.js';

/* onNeed(n, toFirst): the handle's `n need you` (0: back to Sketcher); toFirst() scrolls to the first problem row.
 * onPlan(secondsLeft | null), onGate(n) and onDone(total): once each time the run gets there (the notifications, G3). */
export function mountRunCard({ doc = document, log, fetch, agentId, win = doc.defaultView,
  onNeed = () => {}, onPlan = () => {}, onGate = () => {}, onDone = () => {} }) {
  const el = (tag, cls) => { const e = doc.createElement(tag); if (cls) e.className = cls; return e; };
  const card = el('div', 'card run'), line = el('p'), list = el('ul', 'rows');
  card.append(line, list);
  const rows = new Map();
  let shown = false, phase = 'idle', need = -1;

  const show = () => { if (!shown) { shown = true; log.append(card); } };
  const toFirst = () => {
    const li = list.querySelector('.file-row.problem');
    if (!li) return;
    if (li.scrollIntoView) li.scrollIntoView({ block: 'nearest' });
    li.setAttribute('tabindex', '-1'); li.focus();
  };
  const isProblem = (m, path) => m.phase === 'gate' && m.problems.some(p => p.path === path);
  const addRow = f => {
    if (!isProblem(run.model, f.path)) return null;
    const r = fileRow({ doc, path: f.path, name: f.name || f.path, where: 'Knowledge', remove: async () => {} });
    rows.set(f.path, r); list.append(r.li);
    return r;
  };
  const rowFor = path => (run.model.phase === 'gate' ? rows.get(path) || null : null);

  function onChange(m) {
    if (m.phase !== 'gate') {   // past the gate: decided rows go; a left-out one keeps its Undo (G24)
      for (const [path, r] of rows) if (!r.li.querySelector('.row-name.out')) { r.li.remove(); rows.delete(path); }
    }
    const l = m.line();
    if (l) show();   // empty: no card
    const hit = m.phase === 'gate' && l && /^(\d+) need you/.exec(l.live || '');
    const n = hit ? Number(hit[1]) : 0;
    if (n !== need) { need = n; onNeed(n, toFirst); }
    if (m.phase !== phase) {
      const was = phase; phase = m.phase;
      if (phase === 'plan') onPlan(m.leftSec);
      if (phase === 'gate' && was !== 'gate' && n) onGate(n);
      if (phase === 'done') onDone(m.files.length);
    }
  }

  const run = mountRun({ doc, fetch, url: `/api/agents/${encodeURIComponent(agentId)}`, name: 'knowledge',
    line, list, rowFor, addRow, win, showDone: true, onChange });

  return {
    el: card,
    start: () => run.start(),
    /* The page opened again: a GET redraws the card, or leaves no card when there is nothing to show. */
    resume: () => run.resume(),
    get model() { return run.model; },
    get running() { return run.running; },
  };
}
