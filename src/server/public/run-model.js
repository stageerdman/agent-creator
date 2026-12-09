/* run-model.js: a workflow run as plain state and the words it shows (design-jony.md §3–4). No DOM.
 * Fed the server's events (plan, file, problems, step, done, error) and the user's decisions;
 * line() → the status line and its one action, rowNote(path) → the note on one file row. */

import { fliesOf, isActive } from './run-flies.js';

// The one plain line for each reason. Same words as whyOf in src/creator/sourceText/marks.mjs (a test checks).
export const WHY = {
  'broken-doc': "Couldn't open it · still on this Mac",
  'pages-no-preview': "Couldn't read this Pages file · export it as PDF and drop it here",
  'not-readable-yet': "Can't read {ext} files yet · still on this Mac",
  'no-transcriber': "The transcriber isn't on this Mac",
  'needs-internet': 'Needs the internet once to get the speech reader',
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
/* W2: the running line while the first read downloads the speech model. The decided cut of
 * `Getting the speech reader ready · about 1 min · only once`, short enough to stay one line at 320 px.
 * P5: the real first download plus first read took about 1 min 47 s, so the line says 1–2 min
 * (`ready` dropped so it still fits one line at 320 px). */
export const GETTING = 'Getting speech reader · about 1–2 min';
// `path` fills in the file's extension where the line names it (".key").
const extensionLabel = path => { const m = /\.([^./]+)$/.exec(String(path || '').split('/').pop()); return m && m.index > 0 ? '.' + m[1].toLowerCase() : 'these'; };
export const whyOf = (reason, path) => (WHY[reason] || 'No text could be read from it').replace('{ext}', extensionLabel(path));

const isMedia = kind => kind === 'audio' || kind === 'video';
export const etaSecOf = dur => Math.ceil(3 + (Number(dur) || 0) / 20);
const plural = (n, one, many = one + 's') => `${n} ${n === 1 ? one : many}`;
/* D2: a long file name keeps both ends and loses its middle past 28 characters (full name goes in `title`). */
export const NAME_MAX = 28;
export function cutName(s, max = NAME_MAX) {
  s = String(s || '');
  if (s.length <= max) return s;
  const keep = max - 1, head = Math.ceil(keep / 2);
  return s.slice(0, head) + '…' + s.slice(s.length - (keep - head));
}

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

const TICK_MS = 60000;   // G8: the time on the line changes at most once a minute
const UP = 1.2;          // … and goes up only when the new guess is 20 % or more higher
const STARTS_OVER_SEC = 60;   // a file cut off sooner isn't worth a word: little is lost

// The Build's categories in its order, as the screen names them (build-moment.md §5).
const CATEGORY = { instructions: 'Instructions', knowledge: 'Knowledge', skills: 'Skills' };
const ORDER = ['instructions', 'knowledge', 'skills'];

/* build: the one Build of the whole agent (its words say Building / Transcribing / Built); else one workflow's run. */
export function runModel({ now = Date.now, build = false } = {}) {
  let changedN = 0;   // P9: files changed on disk since their read, while waiting for Build
  let phase = 'idle', error = '', step = null, count = null, total = 0, files = new Map(), problems = [], decided = new Map(), shown = null, shownAt = 0;
  let had = 0, stopping = false, stopFailed = false;   // had: files with text when a paused run came back with no plan
  let cut = null;   // { path, name, elapsedSec }: the file the Stop cut off (F8 note 13)
  let writing = new Set();   // the Build's categories being written now (after all reading)
  let lost = false;   // F4.3: the stream dropped and the server hasn't answered for 30 s

  const reset = plan => {
    files = new Map(); problems = []; decided = new Map(); error = ''; step = null; count = null; shown = null; shownAt = 0;
    had = 0; stopping = false; stopFailed = false; cut = null; writing = new Set();
    for (const f of (plan && plan.files) || []) files.set(f.path, { ...f, step: f.level ? 'done' : 'todo', before: !!f.level });
    total = files.size;
  };
  // A category's own plan inside the Build: its files join the whole plan; nothing already counted starts over.
  const join = plan => {
    for (const p of plan.files || []) {
      const f = files.get(p.path);
      if (!f) { files.set(p.path, { ...p, step: p.level ? 'done' : 'todo', before: !!p.level }); continue; }
      if (p.durationSec != null) f.durationSec = p.durationSec;
      if (p.level && f.step !== 'done') Object.assign(f, { step: 'done', level: p.level, before: true });
    }
    total = files.size;
  };
  // live: the event came while this page watched (a done file may play First light); never from the GET.
  const merge = (d, { live = false } = {}) => {
    const f = files.get(d.path) || { path: d.path, name: d.path.split('/').pop() };
    if (isActive(d.step) && f.step !== d.step) { f.startedAt = now(); f.peak = 0; delete f.progress; }
    if (!d.model) delete f.model;   // W2: only while the server still says it is getting the speech reader
    Object.assign(f, d, { before: false, live: live && d.step === 'done' }); files.set(d.path, f);
  };
  const etaOf = f => f.etaSec ?? etaSecOf(f.durationSec);
  const goneSec = f => (now() - (f.startedAt ?? now())) / 1000;
  // §1.3: the server's percent when it sends one, else the time estimate; never back within a file.
  const progressOf = f => {
    const p = f.progress != null ? f.progress : Math.min(0.95, Math.max(0, goneSec(f) / etaOf(f)));
    f.peak = Math.max(f.peak || 0, p);
    return f.peak;
  };
  // Without the server's word (the Stop's answer came first): the file it last said it was transcribing.
  const cutNow = () => {
    const f = all().find(x => x.step === 'transcribing');
    return f ? { path: f.path, name: f.name, elapsedSec: Math.round(goneSec(f)) } : null;
  };

  // Seconds left: the media still to transcribe, plus 2 s for every other file not done. null: no media left.
  const rawLeft = () => {
    let sec = 0, media = false;
    for (const f of files.values()) {
      if (f.step === 'done') continue;
      if (!isMedia(f.kind)) { sec += 2; continue; }
      media = true;
      sec += f.step === 'transcribing' ? etaOf(f) - goneSec(f) : etaOf(f);
    }
    return media ? sec : null;
  };
  // Changes at most once a minute; goes down freely, up only by 20 % or more.
  const left = () => {
    const raw = rawLeft();
    if (raw == null) return null;
    const t = now();
    if (shown == null || (t - shownAt >= TICK_MS && (raw < shown || raw >= shown * UP))) { shown = raw; shownAt = t; }
    return shown;
  };

  const all = () => [...files.values()];
  const hasText = () => all().filter(f => f.step === 'done' && (f.level === 'ok' || f.level === 'doubtful')).length;
  const undecided = () => problems.filter(p => !decided.has(problemKey(p)));
  const outCount = () => problems.filter(p => decided.get(problemKey(p)) === 'leave-out').reduce((n, p) => n + problemPaths(p).length, 0);

  function apply(event, d = {}) {
    lost = false;
    if (event === 'plan') {
      if (d.category && files.size && phase !== 'idle' && phase !== 'done') join(d);
      else { reset(d); phase = 'plan'; }
    }
    else if (event === 'category') {
      if (d.state === 'building') writing.add(d.category); else writing.delete(d.category);
      if (d.state === 'building') phase = 'building';
    }
    else if (event === 'file') { merge(d, { live: true }); phase = 'running'; }
    else if (event === 'problems') { problems = (d.problems || []).slice(); phase = 'gate'; }
    else if (event === 'step') { step = d.name; count = d.total ? { done: d.done || 0, total: d.total } : null; phase = 'building'; }
    else if (event === 'done') phase = 'done';
    else if (event === 'error') {
      const stopped = d.kind === 'cancelled';
      cut = d.cut || (stopped ? cut || cutNow() : null);
      phase = 'paused'; stopping = false; error = stopped ? '' : d.message || '';
    }
    if (event !== 'error' && event !== 'file') stopFailed = false;   // a refused Stop shows until the run moves on a stage
  }

  /* The GET status. running → drawn as running; stopped → the gate (both with their plan);
   * paused { done, total, message?, cut? } → Paused with Resume (G10: it may have no plan, after a restart). */
  function load(s) {
    lost = false;
    if (s && s.state === 'paused') {
      reset(s.plan); total = files.size || s.total || 0; had = s.done || 0;
      for (const d of Object.values(s.files || {})) merge(d);
      phase = 'paused'; error = s.message || ''; cut = s.cut || null;
      return true;
    }
    if (!s || !s.plan || (s.state !== 'running' && s.state !== 'stopped')) return false;
    reset(s.plan);
    for (const p of Object.values(s.plans || {})) join(p);
    for (const d of Object.values(s.files || {})) merge(d);
    phase = s.state === 'running' ? (s.files && Object.keys(s.files).length ? 'running' : 'plan') : 'gate';
    for (const [c, st] of Object.entries(s.categories || {})) if (st === 'building') writing.add(c);
    if (s.state === 'running' && writing.size) phase = 'building';
    if (s.state === 'stopped') problems = (s.problems || []).slice();
    return true;
  }

  function line() {
    if (stopping) return { text: 'Stopping…', action: null, stopping: true };   // the button stays, blank (firefly-progress §2.2)
    if (lost) return { text: 'Lost touch with the run · trying again', action: null, lost: true };
    if (stopFailed && (phase === 'plan' || phase === 'running')) return { text: "Couldn't stop", action: 'stop', again: true };
    if (phase === 'waiting' && changedN) return { text: `${plural(changedN, 'file')} changed · Build to read ${changedN === 1 ? 'it' : 'them'} again`, action: null, waiting: true };
    if (phase === 'waiting') return total ?{ text: `${plural(total, 'file')} · waiting for Build`, action: null, waiting: true } : null;
    if (build && writing.size && (phase === 'building' || phase === 'running')) {
      const cs = ORDER.filter(c => writing.has(c));
      const n = all().filter(f => cs.includes(f.category)).length;
      return { text: 'Writing ' + cs.map(c => CATEGORY[c]).join(' and ') + (n ? ' · ' + plural(n, 'file') : ''), action: 'stop' };
    }
    if (phase === 'running' && all().some(f => f.step === 'transcribing' && f.model === 'getting')) return { text: GETTING, action: 'stop' };
    if (build && phase === 'plan') {
      const media = all().filter(f => !f.before && isMedia(f.kind));
      return { text: `Building · ${plural(total, 'file')}` + (media.length ? ` · ${timeText(left())}` : '') + ' · on this Mac', action: 'stop' };
    }
    // D1: /new and the agent page say the same running line: verb + file · k of n · time · no text.
    const running = () => {
      const todo = all().filter(f => !f.before), k = todo.filter(f => f.step === 'done').length;
      const at = all().find(f => f.step === 'transcribing') || all().find(f => f.step === 'reading');
      const time = left(), none = todo.filter(f => f.step === 'done' && f.level === 'failed').length;
      const name = at ? cutName(at.name) : '';
      const verb = at ? (at.step === 'transcribing' ? `Transcribing ${name} on this Mac` : `Reading ${name}`) : 'Reading';
      const l = { text: `${verb} · ${k} of ${todo.length}` + (time != null ? ' · ' + leftText(time) : '')
        + (none ? ` · ${none} ${none === 1 ? 'has' : 'have'} no text` : ''), action: 'stop' };
      if (at && name !== at.name) l.title = at.name;
      return l;
    };
    if (build && phase === 'running') return running();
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
      return running();
    }
    if (phase === 'paused') {
      const over = cut && cut.elapsedSec > STARTS_OVER_SEC ? ` · ${cut.name} starts over` : '';
      return { text: `Paused · ${files.size ? hasText() : had} of ${total} have text` + over + (error ? ' · ' + error : ''), action: 'resume' };
    }
    if (phase === 'gate') {
      const u = undecided(), out = outCount();
      const need = u.reduce((n, p) => n + problemPaths(p).length, 0);
      // P6: only files with text count as having it; files left out before the read are named apart.
      const skipped = all().filter(f => f.level === 'left-out').length;
      const have = Math.max(0, total - need - out - skipped);
      const tail = skipped ? ` · ${skipped} left out` : '';
      if (u.length) return { text: `${u.length} need you · ${have} have text` + tail, action: 'continue', ready: false, live: `${u.length} need you` };
      return { text: `All set · ${have} have text` + (out ? `, ${out} taken out` : '') + tail, action: 'continue', ready: true, live: 'All set' };
    }
    if (phase === 'building') {
      if (step !== 'embedding') return { text: 'Merging…', action: null };
      return { text: 'Learning…' + (count ? ` ${count.done} of ${count.total}` : ''), action: null };
    }
    // Done: no `Built ·` line (one-card-build Q-4: the chat says `Agent built`); only the files that had no text.
    if (phase === 'done') {
      const none = all().filter(f => f.level === 'failed').length;
      return { text: none ? `${none} had no text` : '', action: null, done: true };
    }
    return null;
  }

  /* One file row's note while a run is on (not its problem: the view draws those). null: the row at rest. */
  function rowNote(path) {
    const f = files.get(path);
    if (!f || phase === 'idle') return null;
    // G20: its sound tracks couldn't be mixed; quiet, never a problem, and it stays after the run.
    if (f.step === 'done' && f.level === 'ok' && f.firstTrackOf) {
      return { text: `Has ${f.firstTrackOf} sound tracks · only the first was read`, leaveOut: true };
    }
    // P6: a file left out before the read keeps its plain why after the run too.
    if (f.level === 'left-out' && f.before) return { text: f.why || whyOf(f.reason, path), mark: 'out' };
    if (phase === 'done') return null;
    if (f.step === 'waiting' || f.step === 'todo') return phase === 'paused' ? null : { text: 'Waiting' };
    if (isActive(f.step) && phase === 'paused') return null;   // cut off by the Stop: nothing is moving
    if (f.step === 'reading') return { text: 'Reading…' };
    if (f.step === 'transcribing') return { text: 'Transcribing · ' + leftText(etaOf(f) - goneSec(f)), strong: true, bar: progressOf(f) };
    if (f.level === 'doubtful') return { text: 'Needs a look · ' + whyOf(f.reason), strong: true, mark: 'doubt' };
    if (f.level === 'failed') return { text: 'No text · ' + whyOf(f.reason), strong: true, mark: 'fail' };
    if (f.level === 'left-out') return { text: f.why || whyOf(f.reason, path), mark: 'out' };
    if (f.before) return null;
    return { text: 'Text ready' };
  }

  /* §1: each file as a firefly state, in plan order; past `cap` files the drawn ones stand for the run by share. */
  function flies(o) {
    const shown = all().map(f => (isActive(f.step) ? { ...f, progress: progressOf(f) } : f));
    const needYou = new Set(undecided().flatMap(problemPaths));
    const leftOut = new Set(problems.filter(p => decided.get(problemKey(p)) === 'leave-out').flatMap(problemPaths));
    return fliesOf(shown, { phase, stopping, needYou, leftOut, cutPath: cut && cut.path }, o);
  }

  return {
    apply, load, line, rowNote, flies,
    /* F4.3: the line while a dropped run can't be reached (on) and back (off). */
    lose(on) { lost = !!on; },
    /* Files placed, no Build yet (build-moment §2): one quiet line, no button. Never over a run. */
    wait(n, changed = 0) { if (phase === 'idle' || phase === 'waiting') { phase = 'waiting'; total = n; changedN = changed; } },
    /* cut: the server's { path, name, elapsedSec } when it came with the Stop; else the file last said transcribing. */
    stop(c) {
      if (phase === 'idle' || phase === 'done') return;
      cut = c || cutNow(); phase = 'paused'; error = ''; stopping = false; stopFailed = false;
    },
    /* Resume clicked: the planned line and Stop at once; files with text stay, the rest wait. The server says which file is next. */
    askResume() {
      for (const f of files.values()) if (f.step !== 'done') { f.step = 'todo'; delete f.progress; f.peak = 0; }
      phase = 'plan'; cut = null; error = ''; shown = null;
    },
    /* G16: Stop asked of the server: Stopping… until it says yes (then stop()) or no (Couldn't stop · Try again). */
    askStop() { stopping = true; stopFailed = false; },
    stopRefused() { stopping = false; stopFailed = true; },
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
    /* Seconds left as the line says it (null: no estimate). The notice's permission is asked at 10 min (G3). */
    get leftSec() { return phase === 'plan' || phase === 'running' ? rawLeft() : null; },
  };
}
