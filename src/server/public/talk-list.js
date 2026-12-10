/* talk-list.js: the past talks beside the talk (design/chat-history.md §2-§3, §7, §8, §10, §12).
 * One component, two looks chosen by CSS width only: a rail (wide) or a sheet in the talk's place (narrow).
 * Pure helpers first (tested in talk-list.test.mjs), then mountTalkList(), which only draws and reports. */

export const TALK_KEEP = 200;   // the server keeps this many lines per talk (W-2)
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const pad = n => String(n).padStart(2, '0');
const midnight = d => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();

/* §3.1 '12 Nov' this year, '12 Nov 2025' before. */
export function dateOf(iso, now = new Date()) {
  const d = new Date(iso); if (isNaN(d)) return '';
  const s = `${d.getDate()} ${MONTHS[d.getMonth()]}`;
  return d.getFullYear() === now.getFullYear() ? s : `${s} ${d.getFullYear()}`;
}

/* §3.1 Today '08:10' · 'Yesterday' · within 6 days 'Mon' · this year '12 Nov' · older '12 Nov 2025'. */
export function dayOf(iso, now = new Date()) {
  const d = new Date(iso); if (isNaN(d)) return '';
  const days = Math.round((midnight(now) - midnight(d)) / 864e5);
  if (days <= 0) return `${pad(d.getHours())}:${pad(d.getMinutes())}`;
  if (days === 1) return 'Yesterday';
  if (days <= 6) return DAYS[d.getDay()];
  return dateOf(iso, now);
}

/* §3: only talks with words have a row. */
export const withWords = talks => (talks || []).filter(t => t && t.count > 0);

/* §3.2 M4: the oldest talk with words (smallest createdAt). */
export function firstTalkId(talks) {
  let best = null;
  for (const t of withWords(talks)) if (!best || String(t.createdAt) < String(best.createdAt)) best = t;
  return best ? best.id : null;
}

/* §3 the day on a row: the first talk shows 'First words · 12 Nov' (its createdAt). */
export const rowDay = (t, firstId, now = new Date()) =>
  t.id === firstId ? `First words · ${dateOf(t.createdAt, now)}` : dayOf(t.updatedAt, now);

/* N2: never 'Today' as a title: that talk shows the day it began. */
export const rowTitle = (t, now = new Date()) => (!t.title || t.title === 'Today') ? dateOf(t.createdAt, now) : t.title;

/* §3 the last line: an agent line starts with '[Name]: '; the user's own has no prefix. */
export const lastText = (last, name) => !last || !last.text ? '' : (last.who === 'agent' ? `${name}: ` : '') + last.text;

/* §7 the line a search lands on: the first whose text holds q (case-insensitive), as the server's findIn. -1: none. */
export function matchAt(lines, q) {
  const k = String(q || '').trim().toLowerCase(); if (!k) return -1;
  return (lines || []).findIndex(l => l && String(l.text || '').toLowerCase().includes(k));
}

/* §7 the matched words in a line → [before, match, after], or null. */
export function hitParts(text, q) {
  const t = String(text || ''), k = String(q || '').trim().toLowerCase();
  const i = k ? t.toLowerCase().indexOf(k) : -1;
  return i < 0 ? null : [t.slice(0, i), t.slice(i, i + k.length), t.slice(i + k.length)];
}

/* §12 the row's name for a screen reader: 'title, day, last line'. */
export const rowLabel = (title, day, last) => [title, day, last].filter(Boolean).join(', ');

/* ------------------------------------------------------------------ the list ---- */
/* host: where the <nav> goes. name(): the agent's name. Reports: onOpen(id, { q, keyboard }), onNew(), onEscape(),
 * onRename(id, title) → Promise, onDelete(id) → Promise, onRetry(). search(q) → Promise<hits>.
 * → { el, set({ talks, shownId, fresh }), failed(), openFailed(), focusSearch(), focusRow(), clearSearch() }. */
export function mountTalkList({ doc = document, host, name = () => '', onOpen = () => {}, onNew = () => {}, onEscape = () => {},
  onRename = async () => {}, onDelete = async () => {}, onRetry = () => {}, search = async () => [], reduced = false,
  now = () => new Date(), win = doc.defaultView || globalThis, touch = false }) {
  const el = (tag, cls, text) => { const e = doc.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  const nav = el('nav', 'talk-list'); nav.setAttribute('aria-label', 'Past talks');
  const head = el('div', 'talk-head'), h2 = el('h2', '', 'Past talks'), newBtn = el('button', 'act talk-new', 'New talk');
  newBtn.type = 'button'; newBtn.setAttribute('aria-keyshortcuts', 'Meta+N');
  head.append(h2, newBtn);
  const find = el('label', 'talk-find'), field = el('input');
  field.type = 'search'; field.placeholder = 'Search past talks'; field.setAttribute('aria-label', 'Search past talks');
  field.setAttribute('aria-keyshortcuts', 'Meta+F'); field.autocomplete = 'off';
  find.append(field); if (!touch) { const k = el('span', 'talk-key', '⌘F'); k.setAttribute('aria-hidden', 'true'); find.append(k); }
  const status = el('p', 'talk-status'); status.setAttribute('role', 'status');
  const ul = el('ul', 'talk-rows'), note = el('p', 'talk-note'), openErr = el('p', 'talk-err', 'That talk couldn’t open.');
  note.hidden = true; openErr.hidden = true;
  nav.append(head, find, status, ul, note, openErr);
  host.append(nav);

  let talks = [], shownId = null, fresh = false, first = null, q = '', hits = null, seq = 0, timer = 0, drawn = false;
  const rows = new Map(), seenTitle = new Map(), faded = new Set();
  let menu = null, confirm = null;

  const fade = (node, cls) => { if (reduced) return; node.classList.remove(cls); node.classList.add(cls); };
  const items = () => [...ul.children].map(li => li.querySelector('.talk-row')).filter(Boolean);

  const makeRow = t => {
    const li = el('li'), btn = el('button', 'talk-row'), dot = el('span', 'dot'), title = el('span', 'talk-title'),
      day = el('span', 'talk-day'), last = el('span', 'talk-last'), more = el('button', 'talk-more', '⋯');
    btn.type = 'button'; more.type = 'button'; dot.setAttribute('aria-hidden', 'true');
    const dotCol = el('span', 'talk-dot'); dotCol.append(dot);
    btn.append(dotCol, title, day, last); li.append(btn, more);
    btn.addEventListener('click', e => { hideErr(); onOpen(t.id, { q: hits ? q : '', keyboard: e.detail === 0 }); });
    btn.addEventListener('keydown', e => rowKey(e, btn));
    more.addEventListener('click', () => openMenu(t.id));
    const r = { li, btn, dot, title, day, last, more, t }; rows.set(t.id, r); return r;
  };

  const fill = (r, t, second) => {
    r.t = t;
    const title = rowTitle(t, now()), day = rowDay(t, first, now());
    const before = seenTitle.get(t.id);
    if (r.title.textContent !== title) r.title.textContent = title;
    // M3/§5.5: a row born after the first draw fades its title in; an automatic title that changes cross-fades once.
    if (drawn && before === undefined) fade(r.title, 'born');
    else if (drawn && before !== title && !t.named && !faded.has(t.id)) { faded.add(t.id); fade(r.title, 'retitled'); }
    seenTitle.set(t.id, title);
    r.day.textContent = day;
    r.last.replaceChildren();
    const parts = second && second.line ? hitParts(second.line.text, q) : null;
    const prefix = second && second.line && second.line.who === 'agent' ? `${name()}: ` : '';
    if (parts) { const b = el('b', '', parts[1]); r.last.append(prefix + parts[0], b, parts[2]); }
    else r.last.textContent = second && second.line ? prefix + second.line.text : lastText(t.last, name());
    const on = t.id === shownId;
    r.btn.setAttribute('aria-current', on ? 'true' : 'false');
    r.dot.hidden = !on;
    r.btn.setAttribute('aria-label', rowLabel(title, day, r.last.textContent));
    r.more.setAttribute('aria-label', `More for ${title}`);
  };

  const draw = () => {
    const list = hits || withWords(talks);
    const had = doc.activeElement && nav.querySelector && [...rows.values()].find(r => r.btn === doc.activeElement || r.more === doc.activeElement);
    const oldDot = [...rows.values()].find(r => !r.dot.hidden);
    const oldTop = oldDot && oldDot.dot.getBoundingClientRect ? oldDot.dot.getBoundingClientRect().top : null;
    const keep = new Set(list.map(t => t.id));
    for (const id of [...rows.keys()]) if (!keep.has(id)) { rows.get(id).li.remove(); rows.delete(id); }
    const lis = list.map(t => { const r = rows.get(t.id) || makeRow(t); fill(r, t, hits ? t : null); return r.li; });
    const same = lis.length === ul.children.length && lis.every((li, i) => ul.children[i] === li);
    if (!same) ul.replaceChildren(...lis);
    if (had && had.btn.focus && rows.get(had.t.id)) (doc.activeElement === had.more ? had.more : had.btn).focus();
    // Roving tabindex: one stop, the on-screen row or the first; its ⋯ follows it.
    const stop = rows.get(shownId) && keep.has(shownId) ? shownId : list[0] && list[0].id;
    for (const [id, r] of rows) { r.btn.tabIndex = id === stop ? 0 : -1; r.more.tabIndex = id === stop ? 0 : -1; }
    // M2: the dot slides 180 ms from the old row to the new; out of view or reduced → it just appears.
    const nowDot = rows.get(shownId);
    if (!reduced && oldDot && nowDot && oldDot !== nowDot && oldTop != null && typeof nowDot.dot.animate === 'function') {
      const box = nav.getBoundingClientRect(), top = nowDot.dot.getBoundingClientRect().top;
      if (oldTop >= box.top && oldTop <= box.bottom && top >= box.top && top <= box.bottom)
        nowDot.dot.animate([{ transform: `translateY(${oldTop - top}px)` }, { transform: 'none' }], { duration: 180, easing: 'ease-out' });
    }
    // §7 / §10: the quiet lines.
    if (hits && !hits.length) { note.textContent = `Nothing in past talks says "${q}"`; note.hidden = false; }
    else if (!hits) note.hidden = !note.classList.contains('failed');
    else note.hidden = true;
    status.textContent = hits ? (hits.length ? `${hits.length} talk${hits.length === 1 ? '' : 's'}` : note.textContent) : '';
    find.hidden = withWords(talks).length < 2 && !q;   // §10: nothing to search between
    newBtn.style.visibility = fresh ? 'hidden' : '';   // C2
    drawn = true;
  };

  const hideErr = () => { openErr.hidden = true; };
  const move = (from, step) => {
    const all = items(), i = all.indexOf(from);
    if (step > 0) { const n = all[i + 1]; if (n) n.focus(); }
    else if (i <= 0) { if (!find.hidden) field.focus(); }
    else all[i - 1].focus();
  };
  const rowKey = (e, btn) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); move(btn, e.key === 'ArrowDown' ? 1 : -1); }
    else if (e.key === 'Escape') { e.preventDefault(); onEscape(); }
  };
  field.addEventListener('keydown', e => {
    if (e.key === 'ArrowDown') { e.preventDefault(); const f = items()[0]; if (f) f.focus(); }
    else if (e.key === 'Escape') { e.preventDefault(); if (field.value) clearSearch(); else onEscape(); }
  });
  field.addEventListener('input', () => {
    hideErr();
    const text = field.value;
    if (timer) win.clearTimeout(timer);
    if (!text.trim()) { seq++; q = ''; hits = null; draw(); return; }
    timer = win.setTimeout(async () => {
      timer = 0; const mine = ++seq;
      let got; try { got = await search(text); } catch { got = []; }
      if (mine !== seq) return;   // a late answer for older text is dropped
      q = text; hits = Array.isArray(got) ? got : []; draw();
    }, 150);
  });
  const clearSearch = () => { if (timer) win.clearTimeout(timer); timer = 0; seq++; field.value = ''; q = ''; hits = null; draw(); };

  newBtn.addEventListener('click', () => { if (!fresh) onNew(); });

  // §3.3 the row menu: Rename, Delete talk…. Esc or a click elsewhere closes it.
  const closeMenu = () => { if (!menu) return; menu.el.remove(); doc.removeEventListener('keydown', menu.key); doc.removeEventListener('click', menu.away, true); menu = null; };
  const openMenu = id => {
    const r = rows.get(id); if (!r) return;
    const again = menu && menu.id === id; closeMenu(); if (again) return;
    const m = el('div', 'level-menu talk-menu'); m.setAttribute('role', 'menu');
    const item = (words, f) => { const b = el('button', '', words); b.type = 'button'; b.setAttribute('role', 'menuitem'); b.addEventListener('click', () => { closeMenu(); f(); }); m.append(b); return b; };
    const one = item('Rename', () => rename(id));
    item('Delete talk…', () => ask(id));
    const key = e => { if (e.key === 'Escape') { e.preventDefault(); closeMenu(); r.more.focus(); } };
    const away = e => { if (!m.contains || !m.contains(e.target)) { if (e.target !== r.more) closeMenu(); } };
    menu = { id, el: m, key, away }; r.li.append(m);
    doc.addEventListener('keydown', key); doc.addEventListener('click', away, true);
    one.focus();
  };

  // Rename in place (inline-field.js): Enter saves, Esc cancels, an empty title gives the automatic one back.
  const rename = async id => {
    const r = rows.get(id); if (!r) return;
    const { inlineField } = await import('./inline-field.js');
    const span = el('span', 'talk-rename'); r.btn.hidden = true; r.more.hidden = true; r.li.prepend(span);
    let gone = false;
    const done = () => { if (gone) return; gone = true; span.remove();
      for (const n of [...r.li.children]) if (n.classList && n.classList.contains('field-note')) n.remove();
      r.btn.hidden = false; r.more.hidden = false; r.btn.focus(); };
    const f = inlineField({ doc, node: span, label: 'Talk title', value: r.t.named ? r.t.title : '', auto: rowTitle(r.t, now()), max: 80,
      save: t => onRename(id, t), onSaved: done });
    span.addEventListener('keydown', () => { if (!f.open) done(); });
    span.addEventListener('blur', () => { if (!f.open) done(); });
    span.dispatch ? span.dispatch('click') : span.click();
  };

  // Delete: one plain confirm in the page's confirm look; Cancel focused; Esc closes.
  const ask = id => {
    const r = rows.get(id); if (!r) return;
    const p = el('section', 'panel talk-confirm'), actions = el('div', 'actions');
    const no = el('button', 'act', 'Cancel'), yes = el('button', 'act danger', 'Delete');
    no.type = yes.type = 'button';
    p.append(el('h2', '', `Delete "${rowTitle(r.t, now())}"? It can’t be brought back.`), actions); actions.append(no, yes);
    const close = () => { p.remove(); ul.hidden = false; doc.removeEventListener('keydown', key); confirm = null; };
    const key = e => { if (e.key === 'Escape') { e.preventDefault(); close(); r.btn.focus(); } };
    no.addEventListener('click', () => { close(); r.btn.focus(); });
    yes.addEventListener('click', async () => { close(); r.li.remove(); rows.delete(id); talks = talks.filter(t => t.id !== id); if (hits) hits = hits.filter(t => t.id !== id); await onDelete(id); });
    ul.hidden = true; ul.after(p); confirm = p; doc.addEventListener('keydown', key);
    no.focus();
  };

  return {
    el: nav, field, newBtn,
    /* talks: GET /talks's list; shownId: the talk on screen (null: an empty new talk); fresh: New talk is hidden (C2). */
    set(next = {}) {
      if ('talks' in next) { talks = next.talks || []; first = firstTalkId(talks); note.classList.remove('failed'); }
      if ('shownId' in next) shownId = next.shownId;
      if ('fresh' in next) fresh = !!next.fresh;
      draw();
    },
    /* §10 the list could not load: one quiet line and Try again. */
    failed() {
      note.replaceChildren('Past talks couldn’t load. ');
      const again = el('button', 'act main talk-retry', 'Try again'); again.type = 'button';
      again.addEventListener('click', () => onRetry()); note.append(again);
      note.classList.add('failed'); note.hidden = false;
    },
    openFailed() { openErr.hidden = false; },
    focusSearch() { if (find.hidden) return false; field.focus(); if (field.select) field.select(); return true; },
    focusRow() { const all = items(), on = rows.get(shownId); const b = on && all.includes(on.btn) ? on.btn : all[0]; if (b) b.focus(); return !!b; },
    clearSearch,
    count: () => withWords(talks).length,
  };
}
