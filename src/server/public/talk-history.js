/* talk-history.js: the Chat tab with its past talks (design/chat-history.md §2, §4-§8, §10).
 * Owns which talk is on screen (shownId) and the one mountAgentChat drawing it; talk-list.js only draws and reports.
 * Opening a row only reads (GET); the server's open talk moves only when the user sends (§1, §4.4). */
import { mountAgentChat } from './agent-chat.js';
import { mountTalkList, withWords, firstTalkId, matchAt, hitParts, rowTitle, TALK_KEEP } from './talk-list.js';

/* chat: the #chat pane. talk: the open talk's lines (a.talk). past: GET /talks's answer, or null when it failed.
 * events: the build lines, shown only in the first talk (§3.2). isChat(): the Chat tab is selected (keys, §8).
 * wide(): the rail fits (≥ 1120 px). → { ready (Promise), shownId(), chat(), newTalk(), open(tid, opts), refresh(), destroy() }. */
export function mountTalkHistory({ doc = document, fetch, id, name = () => '', chat: pane, log, form, box, err, talk = [], past,
  events = [], reduced = false, onUsedFile = null, win = doc.defaultView || globalThis, isChat = () => true,
  wide = () => !!(win.matchMedia && win.matchMedia('(min-width: 1120px)').matches), touch = false }) {
  const base = `/api/agents/${encodeURIComponent(id)}`;
  const el = (tag, cls, text) => { const e = doc.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  const json = async (url, init) => { const r = await fetch(url, init); if (!r.ok) { const e = new Error(`${url}: ${r.status}`); e.status = r.status; throw e; } return r.json(); };
  const send = (method, body) => ({ method, headers: { 'content-type': 'application/json' }, body: JSON.stringify(body || {}) });

  let talks = past && Array.isArray(past.talks) ? past.talks : [], shownId = null, fresh = false, chat = null, openSeq = 0, hitTimer = 0;
  const firstId = () => firstTalkId(talks);
  const any = () => withWords(talks).length > 0;

  // §2 narrow: the switch line (dot + title ▾, or 'Past talks ▾') and the one New talk (C1). Hidden on wide by CSS.
  const line = el('div', 'talk-switch-line'), sw = el('button', 'talk-switch'), swDot = el('span', 'dot'), swTitle = el('span', 'talk-switch-title'),
    caret = el('span', 'talk-caret', '▾'), swNew = el('button', 'act talk-new', 'New talk');
  sw.type = swNew.type = 'button'; swDot.setAttribute('aria-hidden', 'true'); caret.setAttribute('aria-hidden', 'true');
  sw.setAttribute('aria-expanded', 'false'); sw.setAttribute('aria-controls', 'talk-list'); swNew.setAttribute('aria-keyshortcuts', 'Meta+N');
  sw.append(swDot, swTitle, caret); line.append(sw, swNew);
  const talkEl = log.parentNode;
  if (talkEl && talkEl.before) talkEl.before(line); else pane.append(line);
  const holder = el('div', 'talk-list-host'); line.after(holder);

  const list = mountTalkList({ doc, host: holder, name, reduced, win, touch,
    onOpen: (tid, o) => { closeSheet(false); open(tid, o); },
    onNew: () => newTalk(),
    onEscape: () => { if (chat && chat.running()) return; closeSheet(false); box.focus(); },
    onRename: async (tid, title) => { const s = await json(`${base}/talks/${encodeURIComponent(tid)}`, send('PUT', { title })); talks = talks.map(t => t.id === tid ? { ...t, ...s } : t); draw(); return s; },
    onDelete: tid => remove(tid),
    onRetry: () => refresh(),
    search: q => json(`${base}/talks?q=${encodeURIComponent(q)}`) });
  list.el.id = 'talk-list';

  const listing = () => pane.classList.contains('listing');
  const openSheet = () => { pane.classList.add('listing'); sw.setAttribute('aria-expanded', 'true'); caret.textContent = '▴'; };
  function closeSheet(focus = true) {
    if (!listing()) return;
    pane.classList.remove('listing'); sw.setAttribute('aria-expanded', 'false'); caret.textContent = '▾'; list.clearSearch();
    if (focus) sw.focus();
  }
  sw.addEventListener('click', () => { if (listing()) closeSheet(); else { openSheet(); if (!list.focusSearch()) list.focusRow(); } });
  swNew.addEventListener('click', () => { if (!fresh) newTalk(); });

  function draw() {
    const has = any();
    pane.classList.toggle('no-past', !has);   // C6: no rail, no switch line until a talk has words
    const t = shownId && talks.find(x => x.id === shownId);
    swTitle.textContent = t ? rowTitle(t) : 'Past talks';
    sw.classList.toggle('quiet', !t); swDot.hidden = !t;
    swNew.style.visibility = fresh ? 'hidden' : '';
    list.set({ talks, shownId, fresh });
  }

  const toEnd = () => { const se = doc.scrollingElement || doc.documentElement; if (se) se.scrollTop = se.scrollHeight; };
  const mount = (lines, tid, opts = {}) => {
    if (chat) chat.destroy();
    if (hitTimer) { win.clearTimeout(hitTimer); hitTimer = 0; }
    log.replaceChildren();
    if (err) err.hidden = true;
    const count = opts.count != null ? opts.count : (lines || []).length;
    if (count >= TALK_KEEP) log.append(el('p', 'talk-cut', 'Earlier lines aren’t kept'));
    // §3.2: the build lines only in the first talk (or the fresh one that will become it).
    const showEvents = tid ? tid === firstId() : !any();
    chat = mountAgentChat({ doc, fetch, log, form, box, err, id, name, talk: lines || [], events: showEvents ? events : [], reduced,
      onUsedFile, talkId: tid || null, answered: any() ? true : undefined,
      getTalkId: tid ? null : async () => { const s = await json(`${base}/talks`, send('POST')); return s.id; },
      onAnswer: ({ talkId }) => {
        if (talkId && chat && chat.talkId() === talkId && (shownId === null || shownId === talkId)) { shownId = talkId; fresh = false; }
        refresh();
      } });
  };

  /* §6 open a past talk: read it, swap the pane, land at the end (or on the matched line, §7). */
  async function open(tid, { q = '', keyboard = false } = {}) {
    const mine = ++openSeq;
    let got;
    try { got = await json(`${base}/talks/${encodeURIComponent(tid)}`); }
    catch (e) { if (mine !== openSeq) return false; if (e.status === 404) refresh(); else list.openFailed(); return false; }
    if (mine !== openSeq) return false;
    shownId = tid; fresh = false;
    mount(got.lines, tid, { count: got.count });
    draw();
    const at = q ? matchAt(got.lines, q) : -1;
    if (at >= 0 && !mark(got.lines[at], q)) toEnd();
    else if (at < 0) toEnd();
    if (!reduced && typeof log.animate === 'function') log.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 150, easing: 'ease-out' });
    if (!keyboard) box.focus();
    return true;
  }

  // §7: wrap the matched words of that line in mark.hit, centre it, unwrap after 1.2 s.
  const mark = (lineData, q) => {
    const turns = [...log.children].filter(c => c.classList && (c.classList.contains('you') || c.classList.contains('agent')));
    const node = turns.find(c => String(c.textContent).includes(String(lineData.text).slice(0, 40)));
    if (!node) return false;
    const target = textHolder(node, q);
    if (target) {
      const parts = hitParts(target.textContent, q);
      if (parts) {
        const m = el('mark', 'hit', parts[1]);
        target.replaceChildren(parts[0], m, parts[2]);
        hitTimer = win.setTimeout(() => { hitTimer = 0; if (m.parentNode === target) target.replaceChildren(parts.join('')); }, 1200);
      }
    }
    if (typeof node.scrollIntoView === 'function') node.scrollIntoView({ block: 'center' });
    return true;
  };
  // The deepest element whose own text holds q (a paragraph, a list item, or the bubble itself).
  const textHolder = (node, q) => {
    const k = String(q).toLowerCase();
    const kids = (node.children ? [...node.children] : []).filter(c => c.tagName !== '#TEXT' && String(c.textContent).toLowerCase().includes(k));
    for (const c of kids) { const d = textHolder(c, q); if (d) return d; }
    const own = (node.children ? [...node.children] : []).every(c => c.tagName === '#TEXT' || c.nodeType === 3);
    return own && String(node.textContent).toLowerCase().includes(k) ? node : null;
  };

  /* §5 New talk: clear at once, no request, no row; the first send asks for an id (POST /talks). */
  function newTalk() {
    if (fresh) return false;
    openSeq++;
    shownId = null; fresh = true;
    mount([], null);
    draw();
    closeSheet(false);
    box.focus();
    return true;
  }

  async function refresh() {
    try { const got = await json(`${base}/talks`); talks = Array.isArray(got.talks) ? got.talks : []; draw(); return true; }
    catch { list.failed(); return false; }
  }

  // §3.3 delete: the server answers the talk now open; show it if the deleted one was on screen, else a new talk.
  async function remove(tid) {
    let got = null;
    try { got = await json(`${base}/talks/${encodeURIComponent(tid)}`, { method: 'DELETE' }); } catch { refresh(); return; }
    talks = talks.filter(t => t.id !== tid);
    if (tid === shownId) {
      const next = got && got.open && withWords(talks).some(t => t.id === got.open) ? got.open : null;
      if (next) await open(next); else { fresh = false; newTalk(); }
    }
    await refresh();
  }

  // §8 keys, only while the Chat tab is selected.
  const onKey = e => {
    if (!isChat()) return;
    const k = String(e.key || '').toLowerCase();
    if ((e.metaKey || e.ctrlKey) && k === 'n') { e.preventDefault(); newTalk(); }
    else if ((e.metaKey || e.ctrlKey) && k === 'f') {
      if (!any()) return;
      e.preventDefault(); if (!wide()) openSheet();
      if (!list.focusSearch()) list.focusRow();
    } else if (e.key === 'Escape') {
      if (chat && chat.stop()) { e.preventDefault(); return; }
      if (listing() && !wide()) { e.preventDefault(); closeSheet(false); box.focus(); }
    }
  };
  doc.addEventListener('keydown', onKey);

  // §4 landing: the open talk at its end; C4: an empty open talk with older words lands in the newest with words.
  if (!past) list.failed();
  const open0 = past && past.open;
  let ready;
  if ((talk || []).some(l => l && l.text)) { shownId = open0 || null; mount(talk, shownId); draw(); ready = Promise.resolve(); }
  else if (any()) { draw(); ready = open(withWords(talks)[0].id, { keyboard: true }).then(ok => { if (!ok) newTalk(); }); }
  else { fresh = true; mount([], null); draw(); ready = Promise.resolve(); }

  return {
    ready, list,
    shownId: () => shownId,
    fresh: () => fresh,
    chat: () => chat,
    open, newTalk, refresh, toEnd,
    destroy() { doc.removeEventListener('keydown', onKey); if (chat) chat.destroy(); if (hitTimer) win.clearTimeout(hitTimer); },
  };
}
