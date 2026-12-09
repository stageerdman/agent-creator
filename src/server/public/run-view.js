/* run-view.js: one workflow run drawn on a list of file rows (design-jony.md §3–4).
 * The status line (with its one action: Stop, Resume or Continue), each row's run state in its own note slot,
 * and the gate: problem rows at the top with their fixes. No second list. State lives in run-model.js. */
import { runModel, problemKey, problemPaths, markOf, cleanStart, whyOf } from './run-model.js';
import { postStream } from './post-stream.js';
import { inlineField } from './inline-field.js';
import { FAILED } from './file-row.js';

export const CLAUDE_FAILED = 'Claude couldn’t read it';   // G5: then `Try again` · `Leave out`
const BUSY = { keep: 'Using it…', 'leave-out': 'Leaving out…', 'read-with-claude': 'Reading with Claude…', undo: 'Putting back…' };
const FIXES = ['try-again', 'keep', 'read-with-claude', 'leave-out', 'fix-text'];
const WORD = { 'try-again': 'Try again', keep: 'Use it', 'read-with-claude': 'Read with Claude', 'leave-out': 'Leave out', 'fix-text': 'Fix text' };
const ARIA = { 'try-again': n => `Try ${n} again`, keep: n => `Use it: ${n}`, 'read-with-claude': n => `Read ${n} with Claude`, 'leave-out': n => `Leave out ${n}`, 'fix-text': n => `Fix text of ${n}` };
const TOKENS = 'Sends the pages to Claude. Uses your Claude plan.';
/* D3: the left-out line names the rows' place; a run with no single place (the /new Build) names none. */
export const outLine = where => `taken out${where ? ' of ' + where : ''} · still on this Mac · `;
const ACT_WORDS = { stop: 'Stop', continue: 'Continue', resume: 'Resume' };

/* line: the <p> under the part's title. list: the <ul> of rows. rowFor(path) → a fileRow (file-row.js) or null;
 * addRow(file) → a new row for a file the list doesn't have yet. onDone({ read, out }): the run finished. */
export function mountRun({ doc = document, fetch, url, name = 'knowledge', line, list, rowFor, addRow = () => null,
  now = Date.now, win = doc.defaultView, onDone = () => {}, showDone = false, onChange = () => {}, path = '/workflows/' + name, build = false, reveal = () => {}, where = build ? '' : 'Knowledge' }) {   // onChange(model): after every draw
  const OUT = outLine(where);   // where: the rows' place, for `taken out of [where]`
  // reveal(): F1.2, show the rows (select DNA) before focus jumps to the first fix.
  const el = (tag, cls, text) => { const e = doc.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  const button = (cls, text, aria, on) => { const b = el('button', cls, text); b.type = 'button'; if (aria) b.setAttribute('aria-label', aria); b.addEventListener('click', on); return b; };
  const call = async (method, path, body) => {
    const o = { method }; if (body !== undefined) { o.headers = { 'content-type': 'application/json' }; o.body = JSON.stringify(body); }
    const r = await fetch(url + path, o); if (!r.ok) throw new Error(method + ' ' + path + ': ' + r.status); return r.json().catch(() => null);
  };
  const timers = win || globalThis;
  const m = runModel({ now, build });

  // The status line: its words and one action, made once so focus survives updates.
  line.classList.add('run-line'); line.setAttribute('role', 'status'); line.setAttribute('aria-live', 'polite'); line.hidden = true;
  const words = el('span', 'run-words');
  const act = button('act run-act', '', null, () => onAct());
  line.replaceChildren(words, act);
  // F1.2: the words `2 need you` are a pointer target for the same action as Continue (no role, no tab stop).
  words.addEventListener('click', () => { const l = m.line(); if (l && l.ready === false) onAct(); });

  let ctl = null, active = null, again = false, tick = 0, ordered = false;
  let busy = new Map(), err = new Map(), noClaude = new Set(), editing = new Map(), drawn = new Map(), firstFix = new Map();
  const groups = new Map();      // key → <li> of a grouped problem (no single file row)
  const outAll = new Set();      // paths left out while this page is open (G24)

  const clearLocal = () => {
    busy = new Map(); err = new Map(); noClaude = new Set(); editing = new Map(); drawn = new Map(); firstFix = new Map();
    for (const li of groups.values()) li.remove(); groups.clear(); ordered = false;
  };

  /* ---------- drawing ---------- */
  const note = (text, cls = '') => el('span', 'row-note' + (cls ? ' ' + cls : ''), text);
  const alert = text => { const s = note(text, 'err'); s.setAttribute('role', 'alert'); return s; };

  function noteNodes(n, path, nm) {
    const nodes = [note(n.text, n.strong ? 'strong' : '')];
    if (n.bar != null) { const track = el('span', 'run-time'), fill = el('span', 'run-fill'); fill.style.width = Math.round(n.bar * 1000) / 10 + '%'; track.append(fill); nodes.push(track); }
    if (n.leaveOut) nodes.push(note(' · '), button('row-verb', 'Leave out', `Leave out ${nm}`, () => leaveOut(path)));
    if (n.leaveOut && err.has(path)) nodes.push(alert(' ' + err.get(path)));
    return nodes;
  }

  // A problem's nodes after its name, and how the row shows. key, name: what the row is called.
  function problemView(p, nm) {
    const key = problemKey(p), d = m.decided(key), b = busy.get(key), e = err.get(key);
    const mark = p.level === 'failed' ? 'fail' : 'doubt', why = p.why || whyOf(p.reason);
    const group = `${nm}, ${markOf(p.level)}, ${why}`;
    const tail = e ? [alert(' ' + e)] : [];
    if (b) return { nodes: [note(BUSY[b] || BUSY.keep)], o: { mark, group } };
    if (d === 'read-with-claude') return { nodes: [note('Text ready')], o: {} };
    if (d === 'keep' || d === 'leave-out') {
      const undo = button('row-verb', 'Undo', `Undo: ${d === 'keep' ? 'stop using' : 'put back'} ${nm}`, () => decide(p, 'undo'));
      firstFix.set(key, undo);
      return d === 'keep' ? { nodes: [note('· used · '), undo, ...tail], o: { mark, group } }
        : { nodes: [note(OUT), undo, ...tail], o: { out: true, group } };
    }
    const claudeErr = e === CLAUDE_FAILED;   // G5: Claude couldn't read it · Try again · Leave out
    const fixes = FIXES.filter(f => (p.fixes || []).includes(f) && !(f === 'read-with-claude' && noClaude.has(key))
      && (!claudeErr || f === 'read-with-claude' || f === 'leave-out'));
    const row = el('div', 'run-fixes');
    for (const f of fixes) {
      const again = claudeErr && f === 'read-with-claude';
      row.append(button('fix' + (f === 'fix-text' ? ' quiet' : ''), again ? 'Try again' : WORD[f], again ? `Read ${nm} with Claude again` : ARIA[f](nm),
        () => (f === 'fix-text' ? openFix(p, nm) : f === 'try-again' ? start() : decide(p, f))));   // W2: a new run reads the failed files again
    }
    firstFix.set(key, row.children[0] || null);
    const more = el('div', 'run-more');
    if (editing.has(key)) more.append(editing.get(key));
    const opening = cleanStart(p.start);
    if (opening && !editing.has(key)) more.append(el('q', 'run-start', opening));
    if (d !== 'fix-text') more.append(row);
    if (fixes.includes('read-with-claude') && d !== 'fix-text') more.append(el('p', 'run-tokens', TOKENS));
    if (d === 'fix-text') {
      const redo = button('row-verb', 'Fix text', ARIA['fix-text'](nm), () => openFix(p, nm));
      firstFix.set(key, redo);
      return { nodes: [note('· your text · '), redo, ...tail, ...(editing.has(key) ? [more] : [])], o: { mark, group } };
    }
    return { nodes: [note(`${markOf(p.level)} · ${why}`, 'strong'), ...tail, more], o: { mark, group } };
  }

  // Draw a row only when what it shows changed (cheap re-renders while a run ticks).
  const sigOf = (key, x) => JSON.stringify([key, x, m.decided(key), busy.get(key) || '', err.get(key) || '', noClaude.has(key), editing.has(key)]);
  function paint(id, sig, fn) { if (drawn.get(id) === sig) return; drawn.set(id, sig); fn(); }

  function drawGroup(p) {
    const key = problemKey(p), nm = p.name || `${problemPaths(p).length} audio and video files`;
    let li = groups.get(key);
    if (!li) { li = el('li', 'file-row problem'); groups.set(key, li); list.prepend(li); }
    paint(key, sigOf(key, p), () => {
      const { nodes, o } = problemView(p, nm), label = el('span', 'row-name', nm);
      if (o.out) label.classList.add('out');
      li.setAttribute('data-run', o.mark || 'on'); li.setAttribute('role', 'group'); li.setAttribute('aria-label', o.group || nm);
      li.replaceChildren(label, ...nodes);
    });
  }

  function render() {
    const l = m.line();
    line.hidden = !l || !l.text || (!!l.done && !showDone);   // §3.1: Knowledge's line goes away when done; the /new card keeps `Done · n files`
    if (l) {
      words.textContent = l.text;
      if (l.title) words.title = l.title; else words.removeAttribute('title');   // D2: the cut file name in full
      // Stopping…: the same button keeps its place and focus, blank and aria-disabled, until Resume shows in it.
      act.hidden = !l.action && !l.stopping;
      act.classList.toggle('blank', !!l.stopping);
      if (!l.stopping) act.textContent = l.again ? 'Try again' : ACT_WORDS[l.action] || '';
      act.classList.toggle('go', l.action === 'continue' || l.action === 'resume');
      if (l.ready === false || l.stopping) act.setAttribute('aria-disabled', 'true'); else act.removeAttribute('aria-disabled');
    }
    const gate = m.phase === 'gate', probs = gate ? m.problems : [];
    const byPath = new Map(probs.filter(p => p.path).map(p => [p.path, p]));
    const seen = new Set();
    for (const f of m.files) {
      seen.add(f.path);
      const r = rowFor(f.path) || addRow(f);
      if (!r) continue;
      const p = byPath.get(f.path);
      if (p) { paint(f.path, sigOf(problemKey(p), p), () => { const v = problemView(p, r.name || f.name || f.path); r.show(v.nodes, v.o); }); continue; }
      if (outAll.has(f.path)) { drawOut(f.path, r); continue; }
      const n = m.rowNote(f.path);
      paint(f.path, JSON.stringify([n, err.get(f.path) || '']), () => r.show(n ? noteNodes(n, f.path, r.name || f.name || f.path) : null, n ? { mark: n.mark } : {}));
    }
    for (const path of outAll) if (!seen.has(path)) { const r = rowFor(path); if (r) drawOut(path, r); }
    for (const p of probs) if (!p.path) drawGroup(p);
    if (gate && !ordered) {   // problem rows move to the top once: failed first, then doubtful, each in queue order
      ordered = true;
      const lis = order().map(p => (p.path ? (rowFor(p.path) || {}).li : groups.get(problemKey(p)))).filter(Boolean);
      if (lis.length) list.prepend(...lis);
      // G11: the gate's first focus goes on the first problem row, so its words are read before any fix.
      const first = lis[0];
      if (first && active && undecided().length) { first.setAttribute('tabindex', '-1'); first.focus(); }
    }
    onChange(m);
  }

  // G24: a left-out file keeps its row, `taken out of Knowledge · still on this Mac · Undo`, until the page goes.
  // Outside the gate its Undo puts it back and runs Knowledge again (G17: files with text are skipped).
  function drawOut(path, r) {
    const b = busy.get(path), e = err.get(path), nm = r.name || path;
    paint(path, JSON.stringify(['out', b || '', e || '']), () => {
      if (b) return r.show([note(BUSY[b])], { out: true });
      const undo = button('row-verb', 'Undo', `Undo: put back ${nm}`, () => putBack(path));
      r.show([note(OUT), undo, ...(e ? [alert(' ' + e)] : [])], { out: true });
    });
  }
  // G20: a read file of which only the first sound track was read. After the run its leaving builds again
  // without it; before, the coming build already skips it.
  async function leaveOut(path) {
    if (busy.has(path)) return;
    outAll.add(path); busy.set(path, 'leave-out'); err.delete(path); render();
    try {
      await call('POST', '/sources/decide', { path, fix: 'leave-out' });
      busy.delete(path); drawn.delete(path); render();
      if (m.phase === 'done') start();
    } catch { busy.delete(path); outAll.delete(path); err.set(path, FAILED); drawn.delete(path); render(); }
  }
  async function putBack(path) {
    if (busy.has(path)) return;
    busy.set(path, 'undo'); err.delete(path); render();
    try {
      await call('POST', '/sources/decide', { path, fix: 'undo' });
      busy.delete(path); outAll.delete(path); drawn.delete(path);
      const r = rowFor(path); if (r) r.show(null);
      start();
    } catch { busy.delete(path); err.set(path, FAILED); render(); }
  }
  const order = () => { const ps = m.problems; return [...ps.filter(p => p.level === 'failed'), ...ps.filter(p => p.level !== 'failed')]; };
  const undecided = () => order().filter(p => !m.decided(problemKey(p)));

  /* ---------- the gate's decisions ---------- */
  function focusNext(key) {
    const ps = order(), i = ps.findIndex(p => problemKey(p) === key);
    const next = [...ps.slice(i + 1), ...ps.slice(0, Math.max(i, 0))].find(p => !m.decided(problemKey(p)));
    const b = next && firstFix.get(problemKey(next));
    (b || act).focus();
  }

  async function decide(p, fix) {
    const key = problemKey(p);
    if (busy.has(key)) return;
    busy.set(key, fix); err.delete(key); render();
    let stays = fix === 'undo';
    try {
      const r = await call('POST', '/sources/decide', p.path ? { path: p.path, fix } : { paths: p.paths, fix });
      if (fix === 'read-with-claude' && r && r.error) { err.set(key, CLAUDE_FAILED); stays = true; }
      else if (fix === 'read-with-claude' && r && r.problem) { noClaude.add(key); m.replace(key, { ...p, ...r.problem }); stays = true; }
      else {
        m.decide(key, fix);
        if (fix === 'leave-out') problemPaths(p).forEach(x => outAll.add(x));
        if (fix === 'undo') problemPaths(p).forEach(x => outAll.delete(x));
      }
    } catch { err.set(key, fix === 'read-with-claude' ? CLAUDE_FAILED : FAILED); stays = true; }
    busy.delete(key); render();
    if (stays) { const b = firstFix.get(key); if (b) b.focus(); } else focusNext(key);
  }

  // Fix text: the text in place under the row's first line. Doubtful: what it read; failed: empty, a placeholder.
  function openFix(p, nm) {
    const key = problemKey(p);
    let box = editing.get(key);
    if (!box) {
      box = el('div', 'run-edit'); const node = el('div', 'run-text'); box.append(node);
      inlineField({ doc, node, label: 'Text of ' + nm, multiline: true, required: true,
        value: p.level === 'failed' ? '' : cleanStart(p.start) || '', auto: p.level === 'failed' ? `Paste the text of ${nm}` : '',
        save: text => call('PATCH', '/knowledge/sources?path=' + encodeURIComponent(p.path), { text }),
        onSaved: () => { editing.delete(key); m.decide(key, 'fix-text'); render(); focusNext(key); } });
      editing.set(key, box);
    }
    render();
    box.firstChild && box.firstChild.click();
  }

  /* ---------- the run ---------- */
  function onAct() {
    const l = m.line(); if (!l || !l.action) return;   // blank while Stopping…: a click or Enter sends nothing
    if (l.action === 'stop') return stop();
    if (l.action === 'resume') { m.askResume(); render(); return start(); }   // the button turns Stop at once
    if (l.ready === false) { reveal(); const p = undecided()[0], b = p && firstFix.get(problemKey(p)); if (b) b.focus(); return; }
    start();
  }

  function start() {
    if (active) { again = true; return active; }
    ctl = new AbortController();
    const signal = ctl.signal;
    tick = timers.setInterval(() => { if (m.ticking || m.phase === 'running') render(); }, 1000);
    active = postStream({ fetch, url: url + path, label: 'workflow', signal, onEvent: (e, d) => {
      if (e === 'plan' && !d.category) clearLocal();
      m.apply(e, d); render();
      if (e === 'problems') return 'gate';
      if (e === 'done') return 'done';
      return undefined;
    } }).catch(e => {
      // F4.3: only the server says Paused. A dropped stream keeps its line and rejoins.
      if (!signal.aborted && !(e && (e.data || e.status))) return 'rejoin';
      m.apply('error', signal.aborted ? { kind: 'cancelled' } : e.data || {}); return 'paused';
    })
      .then(end => {
        timers.clearInterval(tick); active = null; ctl = null;
        if (end === 'done') finish();
        render();
        if (end === 'rejoin') { again = false; rejoin(); return end; }
        if (again) { again = false; if (end === 'done') return start(); }
        return end;
      });
    return active;
  }

  function finish() {
    const read = m.read, out = [...outAll];
    clearLocal();
    render();
    for (const p of read) { const r = rowFor(p); if (r && !out.includes(p)) r.light(); }
    onDone({ read, out });
  }

  /* G16: Stop asks the app to stop the run (closing the stream would only stop watching it).
   * `Stopping…` until it says yes, then Paused; a refusal says `Couldn't stop · Try again` and the run goes on. */
  let stopping = null;
  function stop() {
    if ((!ctl && !rejoining) || stopping) return stopping;
    const c = ctl;
    m.askStop(); render();
    stopping = call('POST', path + '/stop')   // stopRefused only shows while it still runs
      .then(() => (ctl === c ? (m.stop(), c ? c.abort() : endRejoin()) : m.stopRefused()), () => m.stopRefused())
      .then(() => { stopping = null; render(); });
    return stopping;
  }

  /* On mount: a run going on joins in; a stopped one comes back as the gate; a paused one waits for Resume. */
  let last = null;   // the last GET status (P9: its changed files)
  async function resume() {
    const s = last = await call('GET', path).catch(() => null);
    // ready | built: nothing to draw. P2: `built` with no endedAt means no Build ever ran, so it is still ready.
    if (!m.load(s)) return s && s.state === 'built' && build && !s.endedAt ? 'ready' : (s && s.state) || null;
    render();
    return s.state === 'running' ? start() : s.state === 'paused' ? 'paused' : 'gate';
  }

  /* F4.3: the stream dropped. GET at once, then after 1, 2, 4 and 8 s, then every 10 s; the line keeps its state.
   * No answer for 30 s: `Lost touch with the run · trying again`, no button. For 2 min: Paused with Resume
   * (a Resume on a run that is in fact going only joins it). */
  const BACKOFF = [0, 1000, 2000, 4000, 8000], LOST_MS = 30000, GIVE_UP_MS = 120000, EVERY_MS = 10000;
  const later = (fn, ms) => (timers.setTimeout ? timers.setTimeout(fn, ms) : setTimeout(fn, ms));
  const unlater = t => (timers.clearTimeout ? timers.clearTimeout(t) : clearTimeout(t));
  let rejoining = null;
  const endRejoin = () => { if (rejoining) unlater(rejoining.t); rejoining = null; };
  function rejoin() {
    if (rejoining) return;
    const since = now(); let n = 0;
    rejoining = { t: 0 };
    const next = () => { rejoining.t = later(attempt, n < BACKOFF.length ? BACKOFF[n] : EVERY_MS); n++; };
    async function attempt() {
      if (!rejoining) return;
      const s = await call('GET', path).catch(() => undefined);
      if (!rejoining) return;
      if (s === undefined) {
        const gone = now() - since;
        if (gone >= GIVE_UP_MS) { endRejoin(); m.apply('error', {}); render(); return; }
        if (gone >= LOST_MS) { m.lose(true); render(); }
        return next();
      }
      endRejoin();
      if (m.load(s)) { render(); if (s.state === 'running') start(); return; }
      m.apply('done'); finish();   // ready or built: it ended while nobody listened
    }
    next();
  }

  /* F4.1: a run started somewhere else. While the page is visible and its run idle or done: GET every 3 s,
   * and once on focus or on becoming visible. Never while hidden. */
  let watching = 0, looking = false;
  async function look() {
    if (active || rejoining || looking || (m.phase !== 'idle' && m.phase !== 'done')) return;
    if (doc.visibilityState === 'hidden') return;
    looking = true;
    const s = await call('GET', path).catch(() => null);
    looking = false;
    if (active || rejoining || !s || (m.phase !== 'idle' && m.phase !== 'done') || !m.load(s)) return;
    render();
    if (s.state === 'running') start();
  }
  const onVisible = () => { if (doc.visibilityState !== 'hidden') look(); };
  function unwatch() {
    if (!watching) return;
    timers.clearInterval(watching); watching = 0;
    if (doc.removeEventListener) doc.removeEventListener('visibilitychange', onVisible);
    if (win && win.removeEventListener) win.removeEventListener('focus', look);
  }
  function watch() {
    if (watching || typeof timers.setInterval !== 'function') return unwatch;   // a window without timers: nothing to watch with
    watching = timers.setInterval(look, 3000);
    if (watching && typeof watching === 'object' && watching.unref) watching.unref();   // under Node it never holds the process
    if (doc.addEventListener) doc.addEventListener('visibilitychange', onVisible);
    if (win && win.addEventListener) win.addEventListener('focus', look);
    return unwatch;
  }

  return { start, stop, resume, render, watch, unwatch, look, get model() { return m; }, get status() { return last; }, get running() { return !!active; }, get rejoining() { return !!rejoining; } };


}
