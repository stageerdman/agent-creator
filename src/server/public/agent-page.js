/* agent-page.js: an agent's own page. Who it is (Profile), what it is made of (DNA), and Talk.
 * Spec: design/agent-page.md. Pure rules first (tested in agent-page.test.mjs), then the page. */
import { nameOf, descOf, plainLine, designHref } from './agent-list.js';
import { inlineField } from './inline-field.js';
import { parseEvents } from './left-side.js';
import { renderMarkdown } from './markdown.js';
import { mountQuality } from './quality-view.js';
import { mountCapabilities } from './capability-view.js';
import { mountDna } from './dna-view.js';
import { knowHost } from './know-view.js';
import { demoFetch, previewMark } from './mock-data.js';
import { mountShare } from './share-view.js';
import { mountAgentChat } from './agent-chat.js';
import { mountTalkHistory } from './talk-history.js';
import { withWords } from './talk-list.js';
import { mountDelete } from './delete-agent.js';
import { watchStuck } from './stuck-rule.js';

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

/* P8. Under an answer: the passages it stood on, each with its file. None → null (nothing under it, one-card-build §6). */
export const whereFrom = sources => {
  const passages = (sources || []).filter(s => s && s.passage).map(s => ({ file: String(s.file || ''), passage: String(s.passage) }));
  return passages.length ? { label: 'Where from', passages } : null;
};

/* C9. The one way back into the build screen. */
export const editHref = designHref;

/* G4. Talk only to a created agent. */
export const canTalk = a => !!(a && a.draft && a.draft.status === 'saved');

/* M4. Has it ever answered? From the talk history, never from a flag. */
export const hasAnswered = talk => (talk || []).some(t => t && t.who === 'agent' && t.text);

/* M4. The box invites by name until the first answer, then the daily words. */
export const talkPlaceholder = (name, answered) => answered ? `Talk to ${name}` : `Say hello to ${name}…`;

/* one-card-build §4. The opening tab: Profile, except ?tab=chat (after Finish) and ?tab=dna. */
export const startTab = tab => tab === 'chat' ? 2 : tab === 'dna' ? 1 : 0;

/* §1.4. The Chat tab's event lines: 'Agent built' at build.endedAt, 'Agent completed' at savedAt (both lit). */
export function chatEvents(a, build) {
  const out = [];
  const built = build && (build.state === 'built' || build.status === 'built');
  if (built) out.push({ words: 'Agent built', at: build.endedAt || null, lit: true });
  if (canTalk(a)) out.push({ words: 'Agent completed', at: (a && a.savedAt) || null, lit: true });
  return out;
}

/* G4/F14/P8. One turn: POST /api/agents/:id/talk, read delta / done / error. → { say, used, sources }. Throws. */
/* `from` tags the turn for token usage: 'test-ground' or (server default) 'conversations'. signal: stop it (Esc). */
export async function streamTalk({ fetch, id, message, from, talkId, signal, onText = () => {} }) {
  const init = { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(talkId ? { message, talkId, from } : { message, from }) };
  if (signal) init.signal = signal;
  const r = await fetch(`/api/agents/${encodeURIComponent(id)}/talk`, init);
  if (!r.ok || !r.body) throw new Error(`talk: status ${r.status}`);
  const rd = r.body.getReader(), dec = new TextDecoder();
  let buf = '', text = '', used = [], sources = [], said = talkId || null;
  for (;;) {
    const { value, done } = await rd.read(); if (done) break;
    const out = parseEvents(buf + dec.decode(value, { stream: true })); buf = out.rest;
    for (const { event, data } of out.events) {
      if (event === 'delta' && data && data.text) onText(text += data.text);
      else if (event === 'done' && data) { if (data.say && data.say !== text) onText(text = data.say); used = Array.isArray(data.used) ? data.used : []; sources = Array.isArray(data.sources) ? data.sources : []; if (data.talkId) said = data.talkId; }
      else if (event === 'error') throw new Error(`talk: ${(data && data.error) || 'error'}`);
    }
  }
  if (!text) throw new Error('talk: empty answer');
  return { say: text, used, sources, talkId: said };
}

/* ------------------------------------------------------------------ the page ---- */
const getJson = async (fetch, url, fallback) => { try { const r = await fetch(url); return r.ok ? await r.json() : fallback; } catch { return fallback; } };

/* Fills the page for agent a. demo: a home mock row (no server behind it). */
export async function mountAgentPage({ doc = document, fetch = window.fetch.bind(window), a, demo = false, reduced = false, store = localStorage, tab = null, onRename = () => {}, go = url => location.assign(url) }) {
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
      parts: (prompt && Array.isArray(prompt.parts) && prompt.parts) || [], dna: a.dna || [], reduced,
      runHost: $('section.run'), reveal: () => { if (picks) pick(1); } });   // F1.2: the run line above the tabs
    const view = doc.defaultView, runEl = $('section.run');
    if (view && view.addEventListener && runEl && runEl.getBoundingClientRect) watchStuck(view, runEl);   // D5
    quality = dnaApi.quality;
    // L3 (UJ12): the one way to delete it, last in DNA. Only a created agent; never in demo.
    if (canTalk(a)) del = mountDelete({ doc, host: $('#dna'), header: $('header'), views: $('#views'), id, name: () => nameOf(a), fetch, go });
  }
  mountQuality({ doc, host: quality, fetch, base, name: nameOf(a), demo });   // not awaited: a build can take a while

  // The switch: Profile | DNA | Chat (one-card-build §4). Roving tabindex; ←/→ move and select (wrap), Home/End.
  // Keys keep focus on the tab; a click or ?tab=chat opening Chat puts focus in the box.
  // Phase 3: the first time DNA opens, its parts rise in one after the other (CSS #dna.enter); never again.
  const tabs = [$('#tab-profile'), $('#tab-dna'), $('#tab-chat')], panes = [$('#profile'), $('#dna'), $('#chat')];
  const log = $('#talk-log'), box = $('#talk-box');
  let picks = 0, entered = false, chatReady = !(canTalk(a) && !demo), hist = null;
  const toEnd = () => { if (hist) hist.toEnd(); else { const se = doc.scrollingElement; if (se) se.scrollTop = se.scrollHeight; } };
  const pick = (i, { focusBox = false } = {}) => {
    tabs.forEach((t, k) => { const on = k === i; t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1; panes[k].hidden = !on; });
    const dna = panes[1];
    if (i === 1 && !entered && picks > 0) { entered = true; dna.classList.add('enter'); }
    else dna.classList.remove('enter');
    picks++;
    if (i === 2) { toEnd(); if (focusBox && chatReady && !$('#talk').hidden) box.focus(); }
  };
  const keys = { ArrowLeft: i => (i + 2) % 3, ArrowRight: i => (i + 1) % 3, Home: () => 0, End: () => 2 };
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => pick(i, { focusBox: true }));
    t.addEventListener('keydown', e => { const go = keys[e.key]; if (!go) return; e.preventDefault(); const j = go(i); pick(j); tabs[j].focus(); });
  });
  const first = startTab(tab);
  pick(first);
  // F1.2: a page that opens with its run at the gate selects DNA at once: the only thing to do is there.
  if (dnaApi) dnaApi.resumed.then(s => { if (s === 'gate') pick(1); });

  // Chat: only a finished agent talks. A draft (built or not) gets one plain line; Sketcher (top right) finishes it.
  // Demo: the sample talk in the same look, and no box.
  const talk = $('#talk'), form = $('#talk-form');
  const showUsed = name => {
    pick(1);
    const row = dnaApi && dnaApi.rowByName(name);
    if (row) { row.li.scrollIntoView({ block: 'center' }); row.light(); row.focus(); }
  };
  if (!canTalk(a) && !demo) { talk.hidden = true; $('#not-yet').hidden = false; return; }
  $('#not-yet').hidden = true; talk.hidden = false;
  if (demo) {
    form.hidden = true;
    mountAgentChat({ doc, fetch, log, form, box, id, name: () => nameOf(a), talk: a.talk || [], reduced }).destroy();
    return;
  }
  // P9: past talks (design/chat-history.md). The rail / switch line around the same chat.
  const [build, past] = await Promise.all([getJson(fetch, base + '/build', null), getJson(fetch, base + '/talks', null)]);
  hist = mountTalkHistory({ doc, fetch, id, name: () => nameOf(a), chat: panes[2], log, form, box, err: $('#talk-err'),
    talk: a.talk || [], past, events: chatEvents(a, build), reduced, onUsedFile: showUsed, isChat: () => !panes[2].hidden });
  await hist.ready;
  chatReady = true;
  // C8: the plain open path (no ?tab) lands a finished agent that has talked on Chat.
  if (first === 2 || (tab == null && withWords(past && past.talks).length)) { pick(2); box.focus(); }
}
