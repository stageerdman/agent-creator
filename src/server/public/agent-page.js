/* agent-page.js: an agent's own page. Who it is (Profile), what it is made of (DNA), and Talk.
 * Spec: design/agent-page.md. Pure rules first (tested in agent-page.test.mjs), then the page. */
import { nameOf, descOf, plainLine, designHref } from './agent-list.js';
import { inlineField } from './inline-field.js';
import { parseEvents } from './left-side.js';
import { renderMarkdown } from './markdown.js';
import { lightOnce } from './new-agent.js';
import { mountQuality } from './quality-view.js';
import { mountCapabilities } from './capability-view.js';
import { mountDna } from './dna-view.js';
import { knowHost } from './know-view.js';
import { demoFetch, previewMark } from './mock-data.js';
import { mountShare } from './share-view.js';
import { mountPastTalks } from './chat-history-mock.js';
import { mountDelete } from './delete-agent.js';

const uniq = list => [...new Set(list.filter(Boolean))];
const live = files => (files || []).filter(f => f && f.state !== 'removed');

/* G2. The DNA, in this order: instructions → made from → RAG files (→ quality, drawn by quality-view.js). */
export function dnaSections({ instructions = '', dna = [], knowledge = [] } = {}) {
  return {
    instructions: String(instructions || '').trim(),
    madeFrom: live(dna).map(f => f.name),
    rag: live(knowledge).map(f => f.name),
  };
}

/* F14. The quiet line under an answer: what it used. Nothing used → no line. */
export const usedLine = used => {
  const names = uniq((used || []).map(u => u && u.name));
  return names.length ? 'Used · ' + names.join(', ') : '';
};

/* P8. Under every answer: the passages it stood on, each with its file. None → the agent's own view. */
export const whereFrom = (sources, name) => {
  const passages = (sources || []).filter(s => s && s.passage).map(s => ({ file: String(s.file || ''), passage: String(s.passage) }));
  return passages.length ? { label: 'Where from', passages } : { label: `${name}'s own view · no reference`, passages };
};

/* C9. The one way back into the build screen. */
export const editHref = designHref;

/* G4. Talk only to a created agent. */
export const canTalk = a => !!(a && a.draft && a.draft.status === 'saved');

/* M4. Has it ever answered? From the talk history, never from a flag. */
export const hasAnswered = talk => (talk || []).some(t => t && t.who === 'agent' && t.text);

/* M4. The box invites by name until the first answer, then the daily words. */
export const talkPlaceholder = (name, answered) => answered ? `Talk to ${name}` : `Say hello to ${name}…`;

/* M5. First words · 30 Nov: once per agent, kept on this Mac (localStorage 'talk.first.<id>' = ISO day). */
const firstKey = id => 'talk.first.' + id;
const pad = n => String(n).padStart(2, '0');
export const isoDay = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;   // local time
export const firstWordsText = iso => {
  const [y, m, d] = String(iso || '').split('-').map(Number);
  return 'First words · ' + new Date(y, (m || 1) - 1, d || 1).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
};
/* On load: 'still' = draw it, unlit, above the first agent turn; 'due' = the next successful answer gets it;
   'none' = older answers and no stored mark (never faked). */
export function firstWordsState(store, id, talk) {
  const iso = store[firstKey(id)];
  if (iso) return hasAnswered(talk) ? { mode: 'still', iso } : { mode: 'none' };
  return hasAnswered(talk) ? { mode: 'none' } : { mode: 'due' };
}
export const keepFirstWords = (store, id, date = new Date()) => { const iso = isoDay(date); store[firstKey(id)] = iso; return iso; };

/* G4/F14/P8. One turn: POST /api/agents/:id/talk, read delta / done / error. → { say, used, sources }. Throws. */
/* `from` tags the turn for token usage: 'test-ground' or (server default) 'conversations'. */
export async function streamTalk({ fetch, id, message, from, onText = () => {} }) {
  const r = await fetch(`/api/agents/${encodeURIComponent(id)}/talk`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ message, from }) });
  if (!r.ok || !r.body) throw new Error(`talk: status ${r.status}`);
  const rd = r.body.getReader(), dec = new TextDecoder();
  let buf = '', text = '', used = [], sources = [];
  for (;;) {
    const { value, done } = await rd.read(); if (done) break;
    const out = parseEvents(buf + dec.decode(value, { stream: true })); buf = out.rest;
    for (const { event, data } of out.events) {
      if (event === 'delta' && data && data.text) onText(text += data.text);
      else if (event === 'done' && data) { if (data.say && data.say !== text) onText(text = data.say); used = Array.isArray(data.used) ? data.used : []; sources = Array.isArray(data.sources) ? data.sources : []; }
      else if (event === 'error') throw new Error(`talk: ${(data && data.error) || 'error'}`);
    }
  }
  if (!text) throw new Error('talk: empty answer');
  return { say: text, used, sources };
}

/* ------------------------------------------------------------------ the page ---- */
const getJson = async (fetch, url, fallback) => { try { const r = await fetch(url); return r.ok ? await r.json() : fallback; } catch { return fallback; } };

/* Fills the page for agent a. demo: a home mock row (no server behind it). */
export async function mountAgentPage({ doc = document, fetch = window.fetch.bind(window), a, demo = false, reduced = false, store = localStorage, onRename = () => {}, go = url => location.assign(url) }) {
  const $ = s => doc.querySelector(s), el = (tag, cls, text) => { const e = doc.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  let del = null;
  const id = a.id, base = `/api/agents/${encodeURIComponent(id)}`;
  doc.title = nameOf(a) + ' · Agent Creator';
  // 1.2/1.3: the name and the description, edited in place (not in demo: no server behind it).
  if (demo) { $('#name').textContent = nameOf(a); $('#desc').textContent = descOf(a); }
  else {
    const putDraft = async patch => { const r = await fetch(base + '/draft?keep=1', { method: 'PUT', headers: { 'content-type': 'application/json' }, body: JSON.stringify(patch) }); if (!r.ok) throw new Error('draft: ' + r.status); return r.json().catch(() => null); };
    const invite = n => `Add a line about ${n}`;
    const desc = inlineField({ doc, node: $('#desc'), label: 'Description', value: (a.draft && a.draft.description) || '', auto: plainLine(a.descriptionAuto),
      empty: invite(nameOf(a)), max: 140, count: 120, save: t => putDraft({ description: t }) });
    inlineField({ doc, node: $('#name'), label: 'Name', value: nameOf(a), required: true, save: t => putDraft({ name: t }),
      onSaved: n => { a.draft = { ...a.draft, name: n }; doc.title = n + ' · Agent Creator'; desc.set({ empty: invite(n) }); if (del) del.rename(); onRename(a); } });
  }
  const edit = $('#edit'); edit.href = editHref(id); edit.hidden = demo;
  // Share (FULL-UX 3.1-3.3, P6 export): only a created agent, in demo too. A mock: no file, no request.
  // Skills travels only when there are some (E6): read once here, not awaited; a demo row has none.
  let shareSkills = [];
  if (canTalk(a) && !demo) getJson(fetch, base + '/skills', { skills: [] }).then(r => { shareSkills = (r && r.skills) || []; });
  if (canTalk(a) && $('#share')) mountShare({ doc, link: $('#share'), header: $('header'), views: $('#views'), a, name: () => nameOf(a), skills: () => shareSkills, reduced });

  // Profile: the three words, from the real capability map (P12). Not awaited: a build can take a while.
  // 1.5: each line moves between rows, kept on this Mac (localStorage 'levels.<id>'); in demo nothing is kept.
  // Know (FULL-UX 1.1): lines that changed row since the last visit say so and blink once.
  // Demo (1.2): a sample map from mock-data.js, marked as a preview; nothing kept, nothing marked.
  if (demo) fetch = demoFetch(a);
  const profile = knowHost({ doc, host: $('#profile'), store: demo ? {} : store, key: 'know.' + id, reduced,
    lead: demo ? previewMark(doc, 'sample map') : null });
  mountCapabilities({ doc, host: profile, fetch, base, name: nameOf(a), demo,
    levels: { store: demo ? {} : store, key: 'levels.' + id, name: () => nameOf(a), reduced } });

  // DNA: instructions → (skills) → made from → RAG files → quality. An empty part says so in plain words.
  let dnaApi = null, quality;
  if (demo) {
    // No server: the row's own files are all there is, as plain lists.
    const ds = dnaSections({ instructions: (a.draft && a.draft.instructions) || '', dna: a.dna || [], knowledge: [] });
    const part = (title, body) => { const s = el('section', 'part'); s.append(el('h2', '', title), body); return s; };
    const names = (list, none) => { if (!list.length) return el('p', 'none', none); const u = el('ul', 'names'); for (const n of list) u.append(el('li', '', n)); return u; };
    const ins = ds.instructions ? el('div', 'instructions md') : el('p', 'none', 'No instructions yet');
    if (ds.instructions) ins.append(renderMarkdown(doc, ds.instructions));
    quality = el('div', 'quality');
    $('#dna').replaceChildren(
      part('Instructions', ins),
      part('Made from', names(ds.madeFrom, 'No files yet')),
      part('RAG files', names(ds.rag, 'None in Knowledge')),
      part('Quality', quality));
  } else {
    // Phase 2: every part adjustable in place (dna-view.js).
    const prompt = await getJson(fetch, base + '/system-prompt', null);
    const instructions = (prompt && prompt.text) || (a.draft && a.draft.instructions) || '';
    dnaApi = await mountDna({ doc, host: $('#dna'), fetch, base, name: () => nameOf(a), instructions,
      parts: (prompt && Array.isArray(prompt.parts) && prompt.parts) || [], dna: a.dna || [], reduced });
    quality = dnaApi.quality;
    // L3 (UJ12): the one way to delete it, last in DNA. Only a created agent; never in demo.
    if (canTalk(a)) del = mountDelete({ doc, host: $('#dna'), header: $('header'), views: $('#views'), id, name: () => nameOf(a), fetch, go });
  }
  mountQuality({ doc, host: quality, fetch, base, name: nameOf(a), demo });   // not awaited: a build can take a while

  // The switch: Profile | DNA. Arrow keys move between the two, like any segmented control.
  // Phase 3: the first time DNA opens, its parts rise in one after the other (CSS #dna.enter); never again.
  const tabs = [$('#tab-profile'), $('#tab-dna')], panes = [$('#profile'), $('#dna')];
  let picks = 0, entered = false;
  const pick = i => {
    tabs.forEach((t, k) => { const on = k === i; t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1; panes[k].hidden = !on; });
    const dna = panes[1];
    if (i === 1 && !entered && picks > 0) { entered = true; dna.classList.add('enter'); }
    else dna.classList.remove('enter');
    picks++;
  };
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => pick(i));
    t.addEventListener('keydown', e => { if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); const j = 1 - i; pick(j); tabs[j].focus(); } });
  });
  pick(0);

  // Talk: only a created agent. A draft gets one plain line; Sketcher (top right) is the way to finish it.
  const talk = $('#talk'), log = $('#talk-log'), form = $('#talk-form'), box = $('#talk-box');
  if (!canTalk(a) || demo) { talk.hidden = true; $('#not-yet').hidden = demo || canTalk(a); return; }
  talk.hidden = false; $('#not-yet').hidden = true;
  mountPastTalks({ doc, talk, log, form, box, current: a.talk, reduced });   // P9 (mock), FULL-UX 4.1-4.3
  let answered = hasAnswered(a.talk);
  const first = firstWordsState(store, id, a.talk);
  let firstDue = first.mode === 'due';
  const mark = (iso, lit) => { const p = el('p', 'first-words', firstWordsText(iso)); p.setAttribute('role', 'note'); if (lit) lightOnce(p, { reduced, win: doc.defaultView }); return p; };
  // M4: focused on every load; "Say hello…" and two breaths until it has answered once.
  box.placeholder = talkPlaceholder(nameOf(a), answered);
  if (!answered && !reduced) box.addEventListener('focus', () => form.classList.add('breath'), { once: true });
  box.addEventListener('input', () => form.classList.remove('breath'));
  box.addEventListener('blur', () => form.classList.remove('breath'));
  // Under an answer: what it used, then Where from. A line kept before P8 has no sources: no claim either way.
  const footer = (d, used, sources) => {
    // 2.5: a file it used is a link to its row on the DNA tab; a skill stays plain text.
    const u = usedLine(used);
    if (u) {
      const p = el('p', 'used'), seen = new Set(), items = (used || []).filter(x => x && x.name && !seen.has(x.name) && seen.add(x.name));
      p.append('Used · ');
      items.forEach((x, k) => {
        if (k) p.append(', ');
        if (x.kind !== 'file') { p.append(x.name); return; }
        const link = el('a', '', x.name); link.href = '#';
        link.addEventListener('click', e => {
          e.preventDefault(); pick(1);
          const row = dnaApi && dnaApi.rowByName(x.name);
          if (row) { row.li.scrollIntoView({ block: 'center' }); row.light(); row.focus(); }
        });
        p.append(link);
      });
      d.append(p);
    }
    if (!Array.isArray(sources)) return;
    const wf = whereFrom(sources, nameOf(a));
    if (!wf.passages.length) { d.append(el('p', 'used own', wf.label)); return; }
    const det = el('details', 'where'); det.append(el('summary', '', wf.label));
    for (const { file, passage } of wf.passages) { const q = el('blockquote'); q.append(el('p', '', passage), el('cite', '', file)); det.append(q); }
    d.append(det);
  };
  const bubble = (who, text, used, sources) => {
    const d = el('div', who);
    if (who === 'agent') { const b = el('div', 'md'); b.append(renderMarkdown(doc, text)); d.append(b); footer(d, used, sources); }
    else d.textContent = text;
    log.append(d); return d;
  };
  let stillDone = first.mode !== 'still';
  for (const t of a.talk || []) if (t && t.text) {
    const d = bubble(t.who === 'agent' ? 'agent' : 'you', t.text, t.used, t.sources);
    if (!stillDone && t.who === 'agent') { d.prepend(mark(first.iso, false)); stillDone = true; }   // after a reload: in place, still
  }
  let busy = false;
  box.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); form.requestSubmit(); } });
  form.addEventListener('submit', async e => {
    e.preventDefault();
    const message = box.value.trim(); if (!message || busy) return;
    busy = true; box.value = '';
    const mine = bubble('you', message), reply = el('div', 'agent wait'), body = el('div', 'md', '…');
    reply.append(body); log.append(reply); reply.scrollIntoView({ block: 'nearest' });
    // M5: the mark goes in at the first words, as the reply's first child, so the answer never jumps.
    // It is kept only once the answer is done; an error removes the reply and the mark with it.
    let marked = false;
    const markFirst = () => { if (firstDue && !marked) { marked = true; reply.prepend(mark(isoDay(), true)); } };
    try {
      const { say, used, sources } = await streamTalk({ fetch, id, message, onText: t => { markFirst(); body.replaceChildren(renderMarkdown(doc, t)); reply.classList.remove('wait'); } });
      markFirst(); body.replaceChildren(renderMarkdown(doc, say)); reply.classList.remove('wait');
      footer(reply, used, sources);
      if (marked) { keepFirstWords(store, id); firstDue = false; }
      if (!answered) { answered = true; box.placeholder = talkPlaceholder(nameOf(a), true); }
    } catch {
      // The words go back in the box, so Enter tries again.
      mine.remove(); reply.remove(); if (!box.value) box.value = message;
      $('#talk-err').hidden = false;
    }
    busy = false; reply.scrollIntoView({ block: 'nearest' }); box.focus();
  });
  box.addEventListener('input', () => { $('#talk-err').hidden = true; });
}
