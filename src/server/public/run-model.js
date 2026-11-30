/* run-model.js: a workflow run as plain state and the words it shows (design-jony.md §3–4). No DOM.
 * Fed the server's events (plan, file, problems, step, done, error) and the user's decisions;
 * line() → the status line and its one action, rowNote(path) → the note on one file row. */

// The one plain line for each reason. Same words as whyOf in src/creator/sourceText/marks.mjs (a test checks).
export const WHY = {
  'no-transcriber': "The transcriber isn't on this Mac",
  'unreadable-media': "This file can't be played · another copy of it may work",
  'no-audio': 'No sound in this video',
  'transcribe-timeout': 'Took too long twice and was stopped',
  empty: 'No words in it',
  'scanned-pdf': 'Pictures of pages, no text in them',
  'unreadable-pdf': 'This PDF is locked or broken · an unlocked copy may work',
  binary: 'Not a kind of file it can read · save it as PDF or text',
  'little-speech': 'Very little speech: mostly music or silence',
  'low-confidence': 'Hard to make out: maybe another language or poor sound',
  'partly-scanned': 'Some pages are pictures, their text is missing',
  'garbled-pdf': 'Some text came out as junk',
  'bad-encoding': 'Some letters came out wrong',
};
export const whyOf = reason => WHY[reason] || 'No text could be read from it';

const isMedia = kind => kind === 'audio' || kind === 'video';
export const etaSecOf = dur => Math.ceil(3 + (Number(dur) || 0) / 20);
const plural = (n, one, many = one + 's') => `${n} ${n === 1 ? one : many}`;

/* 8 min · 1 h 10 min · less than a minute · almost done (past the estimate). */
export function timeText(sec) {
  if (sec <= 0) return 'almost done';
  if (sec < 60) return 'less than a minute';
  const m = Math.round(sec / 60);
  if (m < 60) return `about ${m} min`;
  const h = Math.floor(m / 60), r = m % 60;
  return `about ${h} h` + (r ? ` ${r} min` : '');
}
const leftText = sec => (sec <= 0 ? 'almost done' : timeText(sec) + ' left');

/* The start of a file's text, as one line: no `# … — transcript` header, no leading [mm:ss]. null when empty. */
export function cleanStart(start) {
  if (start == null) return null;
  const t = String(start).replace(/^\s*#[^\n]*—\s*transcript[^\n]*(\n|$)/i, '')
    .replace(/^\s*\[\d{1,2}:\d{2}(?::\d{2})?\]\s*/, '').replace(/\s*\n+\s*/g, ' ').trim();
  return t || null;
}

export const problemKey = p => p.path || 'group:' + (p.paths || []).join('|');
export const problemPaths = p => (p.path ? [p.path] : p.paths || []);
export const markOf = level => (level === 'failed' ? 'No text' : 'Needs a look');

const TICK_MS = 10000;   // the time on the line changes at most every 10 s

export function runModel({ now = Date.now } = {}) {
  let phase = 'idle', error = '', step = null, total = 0, files = new Map(), problems = [], decided = new Map(), shown = null, shownAt = 0;

  const reset = plan => {
    files = new Map(); problems = []; decided = new Map(); error = ''; step = null; shown = null; shownAt = 0;
    for (const f of (plan && plan.files) || []) files.set(f.path, { ...f, step: f.level ? 'done' : 'todo', before: !!f.level });
    total = files.size;
  };
  const merge = d => {
    const f = files.get(d.path) || { path: d.path, name: d.path.split('/').pop() };
    if (d.step === 'transcribing' && f.step !== 'transcribing') f.startedAt = now();
    Object.assign(f, d, { before: false }); files.set(d.path, f);
  };

  // Seconds left: the media still to transcribe, plus 2 s for every other file not done. null: no media left.
  const rawLeft = () => {
    let sec = 0, media = false;
    for (const f of files.values()) {
      if (f.step === 'done') continue;
      if (!isMedia(f.kind)) { sec += 2; continue; }
      media = true;
      const eta = f.etaSec ?? etaSecOf(f.durationSec);
      sec += f.step === 'transcribing' ? eta - (now() - (f.startedAt ?? now())) / 1000 : eta;
    }
    return media ? sec : null;
  };
  // Never goes up, changes at most every 10 s.
  const left = () => {
    const raw = rawLeft();
    if (raw == null) return null;
    const t = now();
    if (shown == null) { shown = raw; shownAt = t; }
    else if (t - shownAt >= TICK_MS) { shown = Math.min(shown, raw); shownAt = t; }
    return shown;
  };

  const all = () => [...files.values()];
  const doneCount = () => all().filter(f => f.step === 'done').length;
  const hasText = () => all().filter(f => f.step === 'done' && (f.level === 'ok' || f.level === 'doubtful')).length;
  const undecided = () => problems.filter(p => !decided.has(problemKey(p)));
  const outCount = () => problems.filter(p => decided.get(problemKey(p)) === 'leave-out').reduce((n, p) => n + problemPaths(p).length, 0);

  function apply(event, d = {}) {
    if (event === 'plan') { reset(d); phase = 'plan'; }
    else if (event === 'file') { merge(d); phase = 'running'; }
    else if (event === 'problems') { problems = (d.problems || []).slice(); phase = 'gate'; }
    else if (event === 'step') { step = d.name; phase = 'building'; }
    else if (event === 'done') phase = 'done';
    else if (event === 'error') { phase = 'paused'; error = d.kind === 'cancelled' ? '' : d.message || ''; }
  }

  /* The GET status: { state, plan, files, problems }. running → drawn as running; stopped → the gate. */
  function load(s) {
    if (!s || !s.plan || (s.state !== 'running' && s.state !== 'stopped')) return false;
    reset(s.plan);
    for (const d of Object.values(s.files || {})) merge(d);
    phase = s.state === 'running' ? (s.files && Object.keys(s.files).length ? 'running' : 'plan') : 'gate';
    if (s.state === 'stopped') problems = (s.problems || []).slice();
    return true;
  }

  function line() {
    if (phase === 'plan') {
      const media = all().filter(f => !f.before && isMedia(f.kind)), cant = all().filter(f => f.before && f.level === 'failed').length;
      const time = media.length ? left() : null;
      return { text: plural(total, 'file') + ' · ' + (media.length ? `${media.length} to transcribe, ${timeText(time)} · ` : '') + 'on this Mac'
        + (cant ? ` · ${cant} it can't read` : ''), action: 'stop' };
    }
    if (phase === 'running') {
      const busy = all().some(f => f.step === 'reading' || f.step === 'transcribing');
      const behind = !busy && (all().find(f => f.step === 'waiting' && f.behind) || {}).behind;
      const time = left();
      if (behind) return { text: `Waiting for ${behind}'s files` + (time != null ? ` · then ${timeText(time)}` : ''), action: 'stop' };
      return { text: `${doneCount()} of ${total}` + (time != null ? ' · ' + leftText(time) : ''), action: 'stop' };
    }
    if (phase === 'paused') return { text: `Paused · ${hasText()} of ${total} have text` + (error ? ' · ' + error : ''), action: 'continue' };
    if (phase === 'gate') {
      const u = undecided(), out = outCount();
      const need = u.reduce((n, p) => n + problemPaths(p).length, 0);
      const have = total - need - out;
      if (u.length) return { text: `${u.length} need you · ${have} have text`, action: 'continue', ready: false, live: `${u.length} need you` };
      return { text: `All set · ${have} have text` + (out ? `, ${out} taken out` : ''), action: 'continue', ready: true, live: 'All set' };
    }
    if (phase === 'building') return { text: step === 'embedding' ? 'Learning…' : 'Merging…', action: null };
    return null;
  }

  /* One file row's note while a run is on (not its problem: the view draws those). null: the row at rest. */
  function rowNote(path) {
    const f = files.get(path);
    if (!f || phase === 'idle' || phase === 'done') return null;
    if (f.step === 'waiting' || f.step === 'todo') return phase === 'paused' ? null : { text: 'Waiting' };
    if (f.step === 'reading') return { text: 'Reading…' };
    if (f.step === 'transcribing') {
      const eta = f.etaSec ?? etaSecOf(f.durationSec), gone = (now() - (f.startedAt ?? now())) / 1000;
      return { text: 'Transcribing · ' + leftText(eta - gone), strong: true, bar: Math.min(0.95, Math.max(0, gone / eta)) };
    }
    if (f.level === 'doubtful') return { text: 'Needs a look · ' + whyOf(f.reason), strong: true, mark: 'doubt' };
    if (f.level === 'failed') return { text: 'No text · ' + whyOf(f.reason), strong: true, mark: 'fail' };
    if (f.before) return null;
    return { text: 'Text ready' };
  }

  return {
    apply, load, line, rowNote,
    stop() { if (phase !== 'idle' && phase !== 'done') { phase = 'paused'; error = ''; } },
    decide(key, fix) { if (fix === 'undo') decided.delete(key); else decided.set(key, fix); },
    /* Read with Claude gave a new reason: the problem stays, with that reason. */
    replace(key, next) { problems = problems.map(p => (problemKey(p) === key ? next : p)); },
    decided: key => decided.get(key) || null,
    get phase() { return phase; },
    get problems() { return problems.slice(); },
    get files() { return all(); },
    /* Read in this run (not there with text before it): the rows that light once at the end. */
    get read() { return all().filter(f => !f.before && f.step === 'done').map(f => f.path); },
    get out() { return problems.filter(p => decided.get(problemKey(p)) === 'leave-out').flatMap(problemPaths); },
    get ticking() { return all().some(f => f.step === 'transcribing'); },
  };
}
