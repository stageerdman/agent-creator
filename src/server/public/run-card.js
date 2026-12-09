/* run-card.js: the run spot on /new (design/firefly-progress.md §2–3). The page's one `section.run`: its line
 * (run-view's status line and its one button), the time line with its heartbeat dot, and problem rows only at the
 * gate. No card in the Sketcher log: the section is unhidden while the run has a line. */
import { mountRun } from './run-view.js';
import { fileRow } from './file-row.js';
import { breathDelay } from './breath.js';

const WHERE = { instructions: 'Instructions', knowledge: 'Knowledge', skills: 'Skills' };

/* onPhase(phase): every change of the run's phase (idle, waiting, plan, running, building, paused, gate, done). */
/* host: the page's `<section class="run" hidden>`. onPlan(secondsLeft | null), onGate(n) and onDone(total): once each
 * time the run gets there (the notifications, G3). now(): the breath clock's time (performance.now). */
export function mountRunCard({ doc = document, host, fetch, agentId, win = doc.defaultView,
  now = () => (win && win.performance ? win.performance.now() : Date.now()),
  onPlan = () => {}, onGate = () => {}, onDone = () => {}, onFlies = () => {}, onPhase = () => {} }) {   // onFlies(flies | null, { moving }): to the field
  const el = (tag, cls) => { const e = doc.createElement(tag); if (cls) e.className = cls; return e; };
  const line = el('p'), time = el('div', 'run-time'), fill = el('span', 'run-fill'), dot = el('i', 'run-dot'), list = el('ul', 'rows');
  time.setAttribute('aria-hidden', 'true'); time.hidden = true;
  time.append(fill, dot);
  host.replaceChildren(line, time, list);
  const rows = new Map();
  let phase = 'idle', beating = false, flying = false;

  const toFirst = () => {
    const li = list.querySelector('.file-row.problem');
    if (!li) return;
    if (li.scrollIntoView) li.scrollIntoView({ block: 'nearest' });
    const fix = li.querySelector('.fix');
    if (fix) return fix.focus();
    li.setAttribute('tabindex', '-1'); li.focus();
  };
  const isProblem = (m, path) => m.phase === 'gate' && m.problems.some(p => p.path === path);
  // P6: at the gate, the files left out before the read get a row too, so the count's `n left out` can be seen.
  const addRow = f => {
    if (run.model.phase !== 'gate' || (!isProblem(run.model, f.path) && f.level !== 'left-out')) return null;
    const r = fileRow({ doc, path: f.path, name: f.name || f.path, where: WHERE[f.category] || 'Knowledge', remove: async () => {} });
    rows.set(f.path, r); list.append(r.li);
    return r;
  };
  const rowFor = path => (run.model.phase === 'gate' ? rows.get(path) || null : null);

  // F2.3: a 2 px track, its fill the share with text, the dot at the fill's end. It breathes only while a file is
  // transcribed, from the shared clock; otherwise it holds .45. Gone when the run is done.
  function drawTime(m, l) {
    time.hidden = !l || !!l.done || !!l.waiting;
    if (!l || l.waiting) { if (flying) { flying = false; onFlies(null); } return; }
    flying = true;
    if (l.done) { onFlies(m.flies(), { moving: true }); return; }
    const fl = m.flies();
    // The field reads these and nothing else for run looks; nothing moves while Stopping…, Paused or at the gate.
    onFlies(fl, { moving: !l.stopping && m.phase !== 'paused' && m.phase !== 'gate' });
    const share = fl.length ? fl.filter(f => f.state === 'done').length / fl.length : 0;
    const pct = Math.round(share * 1000) / 10 + '%';
    fill.style.width = pct; dot.style.left = pct;
    const beat = !l.stopping && fl.some(f => f.state === 'transcribing');
    if (beat && !beating) {   // start in phase with the flies' breath (reduced motion: the 2 s switch, a 4 s cycle)
      const t = now(), still = !!(win && win.matchMedia && win.matchMedia('(prefers-reduced-motion: reduce)').matches);
      dot.style.animationDelay = still ? `-${Math.round(t % 4000)}ms` : breathDelay(t);
    }
    beating = beat; dot.classList.toggle('beat', beat);
  }

  function onChange(m) {
    if (m.phase !== 'gate' && m.phase !== 'waiting') {   // past the gate (P9: changed rows stay while waiting): decided rows go; a left-out one keeps its Undo (G24)
      for (const [path, r] of rows) if (!r.li.querySelector('.row-name.out')) { r.li.remove(); rows.delete(path); }
    }
    const l = m.line();
    // empty: the spot stays hidden; done with nothing to say (no file without text, no left-out row): it goes (Q-4)
    if (l) host.hidden = !!l.done && !l.text && !host.querySelector('.file-row');
    drawTime(m, l);
    if (m.phase !== phase) {
      const was = phase; phase = m.phase;
      onPhase(phase);   // the page locks chat and Create from the press until Built (build-moment §9)
      const hit = m.phase === 'gate' && l && /^(\d+) need you/.exec(l.live || '');
      if (phase === 'plan') onPlan(m.leftSec);
      if (phase === 'gate' && was !== 'gate' && hit) onGate(Number(hit[1]));
      if (phase === 'done') onDone(m.files.length);
    }
  }

  const run = mountRun({ doc, fetch, url: `/api/agents/${encodeURIComponent(agentId)}`, path: '/build', build: true,
    line, list, rowFor, addRow, win, showDone: true, onChange });

  return {
    el: host,
    start: () => run.start(),
    /* The page opened again: a GET redraws the spot, or leaves it hidden when there is nothing to show. */
    resume: () => run.resume(),
    /* Files placed, nothing read (build-moment §2): `n files · waiting for Build`, no button.
     * P9: files changed on disk since their read (the last GET's changedPaths) say so, and their rows show.
     * placed: the agent's files ({ path, name, category }), for the changed rows' names. */
    waiting: (n, placed = []) => {
      const s = run.status || {}, paths = Array.isArray(s.changedPaths) ? s.changedPaths : [];
      run.model.wait(n, paths.length || s.changed || 0);
      run.render();
      for (const path of paths) {
        if (rows.has(path)) continue;
        const f = placed.find(x => x.path === path) || {};
        const r = fileRow({ doc, path, name: f.name || path.split('/').pop(), where: WHERE[f.category] || 'Knowledge', remove: async () => {} });
        const note = el('span', 'row-note'); note.textContent = 'Changed on this Mac';
        r.show([note]);
        rows.set(path, r); list.append(r.li);
      }
    },
    /* Coming back to the gate (G3): focus on the first problem row's fix. */
    toFirst,
    get model() { return run.model; },
    get running() { return run.running; },
  };
}
