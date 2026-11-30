/* chat-history-mock.js (P9, FULL-UX 4.1-4.4): Past talks, inside Talk. The current talk stays real and unchanged.
 * One quiet line above the log: the open talk's title and `Past talks` (the only way in). The list takes the log's
 * place, the box stays. Search filters titles and lines while typing and marks the word. A past talk reads like the
 * log; its box is replaced by one plain line and `Back to this talk`. Sample talks from mock-data.js; no fetch.
 * Spec: Reports/full-ux-prototype-roadmap.md §4. Tested in chat-history-mock.test.mjs. */
import { previewMark, pastTalks } from './mock-data.js';

/* "This talk · …": the first thing you said, cut to five words; nothing said yet → Today. */
export function talkTitle(lines = []) {
  const first = (lines || []).find(l => l && l.who !== 'agent' && l.who !== 'it' && String(l.text || '').trim());
  if (!first) return 'Today';
  const w = String(first.text).trim().split(/\s+/);
  return w.length > 5 ? w.slice(0, 5).join(' ') + '…' : w.join(' ');
}

/* The talks a word finds: by title or by a line. Each hit carries the first matching line (null when the title matched). */
export function findTalks(talks, q) {
  const n = String(q || '').trim().toLowerCase();
  if (!n) return talks.map(t => ({ t, line: null }));
  const out = [];
  for (const t of talks) {
    const line = (t.lines || []).find(l => l.text.toLowerCase().includes(n)) || null;
    if (t.title.toLowerCase().includes(n) || line) out.push({ t, line: t.title.toLowerCase().includes(n) && !line ? null : line });
  }
  return out;
}

export function mountPastTalks({ doc = document, talk, log, form, box, current = [], talks = pastTalks(), reduced = false, later = setTimeout } = {}) {
  const el = (tag, cls, text) => { const e = doc.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  const here = { id: 'here', title: 'This talk', when: talkTitle(current), lines: [] };
  /* This talk's lines, read from the log as it is now, so the list finds what was just said. A reply still waiting is skipped. */
  const has = (d, c) => d.classList && d.classList.contains(c);
  const read = () => {
    here.lines = [];
    for (const d of Array.from(log.children)) {
      if (has(d, 'you')) here.lines.push({ who: 'you', text: d.textContent });
      else if (has(d, 'agent') && !has(d, 'wait')) {
        const md = Array.from(d.children).find(c => has(c, 'md'));
        here.lines.push({ who: 'it', text: (md || d).textContent });
      }
    }
    here.lines = here.lines.filter(l => String(l.text || '').trim());
    here.when = talkTitle(here.lines);
  };
  const line = el('p', 'talk-line'), label = el('span'), toggle = el('button', 'act', 'Past talks');
  toggle.type = 'button'; line.append(label, toggle);
  const view = el('div', 'past'); view.hidden = true;
  talk.prepend(line); log.after(view);   // the log is Talk's first child: the line sits right above it
  let state = 'log', onKey = null;
  /* The line names what is showing: this talk, or the open past talk by its own title and day. No `Past talks` while the list shows. */
  const say = t => { toggle.hidden = state === 'list'; if (t) { label.textContent = `${t.title} · ${t.when}`; return; } read(); label.textContent = 'This talk · ' + here.when; };
  say();

  const marked = (text, q) => {
    const s = el('span', 'hit'), i = text.toLowerCase().indexOf(q.toLowerCase());
    if (i < 0) { s.textContent = text; return s; }
    s.append(doc.createTextNode(text.slice(0, i)), el('mark', null, text.slice(i, i + q.length)), doc.createTextNode(text.slice(i + q.length)));
    return s;
  };

  function list(q = '') {
    state = 'list'; log.hidden = true; form.hidden = false; view.hidden = false; view.textContent = ''; say();
    const search = el('input', 'past-search'); search.type = 'search'; search.placeholder = 'Search past talks';
    search.setAttribute('aria-label', 'Search past talks'); search.value = q;
    const ul = el('ul', 'past-list'), none = el('p', 'note'); none.setAttribute('role', 'status');
    const fill = () => {
      ul.textContent = ''; const w = search.value.trim();
      const hits = findTalks([here, ...talks], w);
      for (const { t, line: hit } of hits) {
        const li = el('li'), b = el('button', 'past-item'); b.type = 'button';
        b.append(doc.createTextNode(t.title), el('span', 'when', t === here ? here.when : t.when));
        if (w && hit) b.append(marked(hit.text, w));
        b.addEventListener('click', () => (t === here ? back() : open(t)));
        li.append(b); ul.append(li);
      }
      none.textContent = hits.length ? '' : `No talk mentions ‘${w}’.`; none.hidden = !!hits.length;
    };
    search.addEventListener('input', fill);
    view.append(search, previewMark(doc, 'sample talks'), ul, none);
    fill(); search.focus();
    listen();
  }

  function open(t) {
    state = 'open'; view.textContent = ''; form.hidden = true; say(t);
    const lines = el('div', 'past-log');
    for (const l of t.lines) { const d = el('div', l.who === 'it' ? 'agent' : 'you'); if (l.who === 'it') d.append(el('div', 'md', l.text)); else d.textContent = l.text; lines.append(d); }
    const foot = el('p', 'note', 'Picking up a past talk comes with chat history.');
    const ret = el('button', 'act main', 'Back to this talk'); ret.type = 'button'; ret.addEventListener('click', back);
    view.append(previewMark(doc, 'sample talk'), lines, foot, ret);
    ret.focus();
  }

  function back() {
    state = 'log'; view.hidden = true; view.textContent = ''; log.hidden = false; form.hidden = false; say();
    if (onKey) { doc.removeEventListener('keydown', onKey); onKey = null; }
    const end = log.children[log.children.length - 1];
    if (end && !reduced) { end.classList.add('glow'); later(() => end.classList.remove('glow'), 600); }
    box.focus();
  }

  function listen() {
    if (onKey) return;
    onKey = e => { if (e.key === 'Escape' && state !== 'log') back(); };
    doc.addEventListener('keydown', onKey);
  }

  toggle.addEventListener('click', () => list());   // hidden while the list shows: `This talk` and Esc are the ways back
  form.addEventListener('submit', () => { if (state !== 'log') back(); });   // sending from the list: the answer shows in this talk
  return { list, open, back, state: () => state };
}
