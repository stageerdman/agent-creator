/* agent-chat.js: the talk with a built agent (design/one-card-build.md §1.3, §6). One component, two places:
 * the /new left side after the build and the agent page's Chat tab, so they can never drift.
 * Pure helpers first (tested in agent-chat.test.mjs), then mountAgentChat(), which draws and sends. */
import { renderMarkdown } from './markdown.js';
import { eventLine } from './ask-card.js';
import { streamTalk, usedLine, whereFrom, talkPlaceholder, hasAnswered } from './agent-page.js';

const time = at => { const t = at == null ? NaN : new Date(at).getTime(); return isNaN(t) ? null : t; };

/* §1.4. Events and talk merged by time. A talk entry with no time sorts before 'Agent completed'
 * (it was said before times were kept); an event with no time keeps its own place. Stable otherwise.
 * → [{ kind: 'event', words, at, lit } | { kind: 'talk', who, text, used, sources }]. */
export function mergeByTime(events = [], talk = []) {
  const ev = (events || []).filter(e => e && e.words).map((e, i) => ({ kind: 'event', ...e, t: time(e.at), i }));
  const tk = (talk || []).filter(t => t && t.text).map((t, i) => ({ kind: 'talk', ...t, t: time(t.at), i: 1000 + i }));
  const done = ev.find(e => e.words === 'Agent completed');
  // A talk line with no time was said before times were kept: before the first timed talk and before
  // 'Agent completed' (or after everything timed when there is neither).
  const bound = Math.min(done && done.t != null ? done.t : Infinity, ...tk.filter(t => t.t != null).map(t => t.t));
  const key = x => x.t != null ? x.t : x.kind === 'talk' ? (bound === Infinity ? Number.MAX_VALUE : bound - 0.5) : (x.words === 'Agent built' ? -Infinity : Infinity);
  return [...ev, ...tk].map((x, n) => ({ x, n, k: key(x) }))
    .sort((a, b) => a.k - b.k || a.n - b.n)
    .map(({ x }) => { const { t, i, ...rest } = x; return rest; });
}

/* Draws the talk into `log` and sends from `form`/`box`. → { addEvent(words, at, lit), answered(), stop(), destroy() }.
 * waitText(): the wait line's words ('…' on the agent page, '[Name]…' on /new); agentClass: the reply's class.
 * onUsedFile(name): a used file is a link calling it (agent page → DNA row); without it, plain text. */
export function mountAgentChat({ doc = document, fetch, log, form, box, err, id, name = () => '', talk = [], events = [],
  reduced = false, agentClass = 'agent', waitText = () => '…', onAnswer = () => {}, onUsedFile = null, from,
  talkId = null, getTalkId = null, answered: wasAnswered }) {
  const el = (tag, cls, text) => { const e = doc.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  const near = node => { if (node && typeof node.scrollIntoView === 'function') node.scrollIntoView({ block: 'nearest' }); };
  // C3: a new talk with an agent that has answered before still says 'Talk to [Name]…'.
  let answered = wasAnswered === undefined ? hasAnswered(talk) : !!wasAnswered;
  let dead = false;   // destroyed (another talk opened): a late answer must not touch this box

  // Under an answer: what it used, then Where from (only when it has passages). Nothing else.
  const footer = (d, used, sources) => {
    if (usedLine(used)) {
      const p = el('p', 'used'), seen = new Set(), items = (used || []).filter(x => x && x.name && !seen.has(x.name) && seen.add(x.name));
      p.append('Used · ');
      items.forEach((x, k) => {
        if (k) p.append(', ');
        if (x.kind !== 'file' || !onUsedFile) { p.append(x.name); return; }
        const link = el('a', '', x.name); link.href = '#';
        link.addEventListener('click', e => { e.preventDefault(); onUsedFile(x.name); });
        p.append(link);
      });
      d.append(p);
    }
    const wf = whereFrom(sources);
    if (!wf) return;
    const det = el('details', 'where'); det.append(el('summary', '', wf.label));
    for (const { file, passage } of wf.passages) { const q = el('blockquote'); q.append(el('p', '', passage), el('cite', '', file)); det.append(q); }
    d.append(det);
  };
  const bubble = (who, text, used, sources) => {
    const d = el('div', who === 'agent' ? agentClass : 'you');
    if (who === 'agent') { const b = el('div', 'md'); b.append(renderMarkdown(doc, text)); d.append(b); footer(d, used, sources); }
    else d.textContent = text;
    log.append(d); return d;
  };
  const addEvent = (words, at, lit = true) => { const line = eventLine({ doc, words, at, lit }); log.append(line.el); return line; };

  for (const x of mergeByTime(events, talk)) {
    if (x.kind === 'event') addEvent(x.words, x.at, x.lit);
    else bubble(x.who === 'agent' ? 'agent' : 'you', x.text, x.used, x.sources);
  }

  // M4: 'Say hello…' and two breaths until it has answered once.
  box.placeholder = talkPlaceholder(name(), answered);
  const calm = () => form.classList.remove('breath');
  const breathe = () => { if (!answered && !reduced) form.classList.add('breath'); };
  box.addEventListener('focus', breathe, { once: true });
  box.addEventListener('input', calm); box.addEventListener('blur', calm);
  const hideErr = () => { if (err) err.hidden = true; };
  box.addEventListener('input', hideErr);

  let busy = false, ctrl = null;
  const onKey = e => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); form.requestSubmit(); } };
  const onSubmit = async e => {
    e.preventDefault();
    const message = box.value.trim(); if (!message || busy) return;
    busy = true; box.value = ''; hideErr();
    const mine = bubble('you', message), reply = el('div', agentClass + ' wait'), body = el('div', 'md', waitText());
    reply.append(body); log.append(reply); near(reply);
    ctrl = typeof AbortController === 'function' ? new AbortController() : null;
    let text = '';
    const show = t => { text = t; body.replaceChildren(renderMarkdown(doc, t)); reply.classList.remove('wait'); };
    try {
      // A new talk gets its id on the first send (POST /talks), so an empty one is never kept.
      if (!talkId && getTalkId) talkId = await getTalkId();
      const got = await streamTalk({ fetch, id, message, from, talkId: talkId || undefined, signal: ctrl && ctrl.signal, onText: show });
      const { say, used, sources } = got;
      if (got.talkId) talkId = got.talkId;
      show(say); footer(reply, used, sources);
      const first = !answered;
      if (first) { answered = true; if (!dead) box.placeholder = talkPlaceholder(name(), true); }
      onAnswer({ say, first, talkId });
    } catch {
      // Stopped with words on screen: the partial answer stays. Else the words go back in the box, so Enter tries again.
      const stopped = ctrl && ctrl.signal.aborted;
      if (stopped && text) reply.classList.remove('wait');
      else if (!dead) { mine.remove(); reply.remove(); if (!box.value) box.value = message; if (err && !stopped) err.hidden = false; }
    }
    busy = false; ctrl = null; if (dead) return;
    near(reply); if (box.focus) box.focus();
  };
  box.addEventListener('keydown', onKey);
  form.addEventListener('submit', onSubmit);

  return {
    addEvent,
    answered: () => answered,
    running: () => busy,
    /* Esc while it answers: stop that answer. → true when there was one. */
    stop() { if (!ctrl) return false; ctrl.abort(); return true; },
    talkId: () => talkId,
    destroy() { dead = true; box.removeEventListener('keydown', onKey); box.removeEventListener('focus', breathe);
      box.removeEventListener('input', calm); box.removeEventListener('blur', calm); box.removeEventListener('input', hideErr); form.removeEventListener('submit', onSubmit); },
  };
}
