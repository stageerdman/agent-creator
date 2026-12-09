/* run-flies.js: each file of a run as a firefly state (design/firefly-progress.md §1). Pure; no DOM.
 * run-model.js hands in what it knows; the canvas draws what comes out and reads nothing else for run looks. */

export const FIELD_CAP = 3000;

// 0–19 % → 1, 20–39 → 2, 40–59 → 3, 60–79 → 4, 80 % and up → 5. Step 5 is never done: only the server says done.
export const stepOf = progress => Math.min(5, 1 + Math.floor(Math.max(0, progress) * 5));

const hasText = level => level === 'ok' || level === 'doubtful';
export const isActive = step => step === 'transcribing' || step === 'reading' || step === 'reading-with-claude';

/* One file's state by the §1.2 table. run: { phase, stopping, needYou: Set, leftOut: Set, cutPath }. */
function stateOf(f, run) {
  if (run.phase === 'building' || run.phase === 'done') return { state: 'done' };
  if (run.phase === 'gate') {
    if (run.needYou.has(f.path)) return { state: 'needs-you' };
    // A left-out file gets the field's own `removed` look; here it only stops moving.
    return { state: run.leftOut.has(f.path) ? 'stopped' : 'done' };
  }
  if (f.level === 'failed') return { state: 'needs-you' };
  if (f.level === 'left-out') return { state: 'stopped' };   // G4: left out on its own, asks for nothing
  if ((f.step === 'done' || f.before) && hasText(f.level)) return f.live ? { state: 'done', live: true } : { state: 'done' };
  if (run.phase === 'paused' || run.stopping) return f.path === run.cutPath ? { state: 'stopped', cut: true } : { state: 'stopped' };
  if (isActive(f.step)) return { state: 'transcribing', progress: f.progress };
  return { state: 'waiting' };
}

const fly = (fileId, s) => ({
  fileId, state: s.state,
  progress: s.state === 'transcribing' ? s.progress : null,
  step: s.state === 'transcribing' ? stepOf(s.progress) : 0,
  ...(s.cut ? { cut: true } : {}), ...(s.live ? { live: true } : {}),
});

/* Past the cap the drawn flies stand for the whole run by share, so the lit share equals the line's `k of n`:
 * needs-you first (at least one if any), then done, then the active files, the rest waiting or stopped. */
function byShare(states, files, cap, run) {
  const n = files.length, count = st => states.filter(s => s.state === st).length;
  const needs = count('needs-you'), done = count('done');
  const nNeed = Math.min(cap, needs ? Math.max(1, Math.ceil(cap * needs / n)) : 0);
  const nDone = Math.min(cap - nNeed, Math.round(cap * done / n));
  const active = states.filter(s => s.state === 'transcribing');
  const rest = run.phase === 'paused' || run.stopping ? 'stopped' : 'waiting';
  return files.slice(0, cap).map((f, i) => {
    if (i < nNeed) return fly(f.path, { state: 'needs-you' });
    if (i < nNeed + nDone) return fly(f.path, { state: 'done' });
    const a = active[i - nNeed - nDone];
    return fly(f.path, a || { state: rest });
  });
}

/* files: [{ path, step, level, before, progress, live }] in plan order (progress already the shown one). */
export function fliesOf(files, run, { cap = FIELD_CAP } = {}) {
  const states = files.map(f => stateOf(f, run));
  if (files.length > cap) return byShare(states, files, cap, run);
  return files.map((f, i) => fly(f.path, states[i]));
}
