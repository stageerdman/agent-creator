// The agent page's pure rules: design/agent-page.md.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { nameOf } from './agent-list.js';
import { dnaSections, usedLine, whereFrom, editHref, canTalk, streamTalk,
  hasAnswered, talkPlaceholder, startTab, chatEvents, mountAgentPage } from './agent-page.js';

test('G2. DNA in order: instructions, made from, RAG files (quality is quality-view.js)', () => {
  const ds = dnaSections({
    instructions: '  Be kind.  ',
    dna: [{ name: 'a', state: 'processed' }, { name: 'b', state: 'processing' }, { name: 'c', state: 'removed' }],
    knowledge: [{ name: 'k.pdf' }],
  });
  assert.deepEqual(Object.keys(ds), ['instructions', 'madeFrom', 'rag']);
  assert.equal(ds.instructions, 'Be kind.');
  assert.deepEqual(ds.madeFrom, ['a', 'b']);
  assert.deepEqual(ds.rag, ['k.pdf']);
  assert.deepEqual(dnaSections().madeFrom, []);
});

test('F14. the used line names each thing once, and is empty when nothing was used', () => {
  assert.equal(usedLine([{ kind: 'skill', name: 'Tax' }, { kind: 'file', name: 'a.pdf' }, { kind: 'file', name: 'a.pdf' }]), 'Used · Tax, a.pdf');
  assert.equal(usedLine([]), '');
  assert.equal(usedLine(undefined), '');
});

test('C9. edit goes back to the build screen; G4. only a created agent talks', () => {
  assert.equal(editHref('a b'), '/new?agent=a%20b');
  assert.equal(canTalk({ draft: { status: 'saved' } }), true);
  assert.equal(canTalk({ draft: { status: 'draft' } }), false);
  assert.equal(canTalk(null), false);
});

const sse = s => async () => new Response(s, { status: 200 });

test('G4/P8. streamTalk reads deltas, then done with used and sources', async () => {
  const seen = [];
  const out = await streamTalk({
    fetch: sse('event: delta\ndata: {"text":"Hi "}\n\nevent: delta\ndata: {"text":"**there**"}\n\nevent: done\ndata: {"say":"Hi **there**","used":[{"kind":"file","name":"a.pdf"}],"sources":[{"file":"a.pdf","passage":"p"}]}\n\n'),
    id: 'x', message: 'hello', onText: t => seen.push(t),
  });
  assert.equal(out.say, 'Hi **there**');
  assert.deepEqual(out.used, [{ kind: 'file', name: 'a.pdf' }]);
  assert.deepEqual(out.sources, [{ file: 'a.pdf', passage: 'p' }]);
  assert.deepEqual(seen, ['Hi ', 'Hi **there**']);
  const bare = await streamTalk({ fetch: sse('event: done\ndata: {"say":"x"}\n\n'), id: 'x', message: 'm' });
  assert.deepEqual(bare.sources, [], 'no sources sent = own view');
});

test('P8. Where from lists each passage with its file; none is nothing at all (no own-view line)', () => {
  assert.deepEqual(whereFrom([{ file: 'a.md', passage: 'one' }, { file: 'b.md', passage: '' }, null]), {
    label: 'Where from', passages: [{ file: 'a.md', passage: 'one' }],
  });
  assert.equal(whereFrom([]), null);
  assert.equal(whereFrom(undefined), null);
});

test('§4. the opening tab: Profile, except ?tab=chat and ?tab=dna', () => {
  assert.equal(startTab('chat'), 2); assert.equal(startTab('dna'), 1);
  assert.equal(startTab('profile'), 0); assert.equal(startTab(null), 0); assert.equal(startTab('x'), 0);
});

test('§1.4. chat events: Agent built at endedAt when built, Agent completed at savedAt when finished', () => {
  const a = { draft: { status: 'saved' }, savedAt: '2026-12-01T17:55:00Z' };
  assert.deepEqual(chatEvents(a, { state: 'built', endedAt: '2026-12-01T17:48:00Z' }), [
    { words: 'Agent built', at: '2026-12-01T17:48:00Z', lit: true }, { words: 'Agent completed', at: '2026-12-01T17:55:00Z', lit: true }]);
  assert.deepEqual(chatEvents({ draft: { status: 'saved' } }, { status: 'built' }).map(e => e.at), [null, null], 'no times: lines without');
  assert.deepEqual(chatEvents({ draft: { status: 'draft' } }, { state: 'running' }), []);
  assert.deepEqual(chatEvents(a, null).map(e => e.words), ['Agent completed']);
});

test('G4. streamTalk throws on error, bad status and an empty answer', async () => {
  await assert.rejects(streamTalk({ fetch: sse('event: error\ndata: {"error":"boom"}\n\n'), id: 'x', message: 'm' }), /boom/);
  await assert.rejects(streamTalk({ fetch: async () => new Response('', { status: 500 }), id: 'x', message: 'm' }), /500/);
  await assert.rejects(streamTalk({ fetch: sse('event: done\ndata: {}\n\n'), id: 'x', message: 'm' }), /empty/);
});

/* ---- CREATING-A-SOUL M4 / M5 (updates/2026-11-30 CREATING-A-SOUL, 02-merlin-magic.md) ---- */

test('M4. "Say hello to [Name]…" until it has answered once (from history), then "Talk to [Name]"', () => {
  assert.equal(hasAnswered([]), false);
  assert.equal(hasAnswered(undefined), false);
  assert.equal(hasAnswered([{ who: 'you', text: 'hi' }]), false);
  assert.equal(hasAnswered([{ who: 'you', text: 'hi' }, { who: 'agent', text: 'Hello.' }]), true);
  assert.equal(talkPlaceholder('Clara', false), 'Say hello to Clara…');
  assert.equal(talkPlaceholder('Clara', true), 'Talk to Clara');
});

/* A small DOM, just enough for mountAgentPage (no DOM library in this repo). */
function fakeDoc() {
  const byId = new Map();
  class Node {
    constructor(tag) { this.tagName = tag; this.children = []; this.parent = null; this.attrs = {}; this._text = ''; this.hidden = false; this.listeners = {}; this.placeholder = ''; this.value = ''; this.style = {};
      const cls = new Set(); this.classList = { add: (...c) => c.forEach(x => cls.add(x)), remove: (...c) => c.forEach(x => cls.delete(x)), contains: c => cls.has(c), toggle: (c, on) => (on ?? !cls.has(c)) ? cls.add(c) : cls.delete(c) }; this._cls = cls; }
    get className() { return [...this._cls].join(' '); } set className(v) { this._cls.clear(); String(v).split(/\s+/).filter(Boolean).forEach(c => this._cls.add(c)); }
    get textContent() { return this._text + this.children.map(c => c.textContent).join(''); } set textContent(v) { this.children.forEach(c => { c.parent = null; }); this.children = []; this._text = String(v); }
    get firstElementChild() { return this.children[0] || null; }
    get offsetWidth() { return 0; }
    get isConnected() { let n = this; while (n.parent) n = n.parent; return n === root; }
    _take(list) { const out = []; for (const c of list) { if (c.tagName === '#frag') out.push(...c.children.splice(0)); else out.push(c); } out.forEach(c => { if (c.parent) c.remove(); c.parent = this; }); return out; }
    append(...c) { this.children.push(...this._take(c.map(x => typeof x === 'string' ? Object.assign(new Node('#text'), { _text: x }) : x))); }
    prepend(...c) { this.children.unshift(...this._take(c)); }
    after(n) { const p = this.parent, i = p.children.indexOf(this); p._take([n]); p.children.splice(i + 1, 0, n); }
    replaceChildren(...c) { this.textContent = ''; this.append(...c); }
    remove() { if (!this.parent) return; const p = this.parent; p.children.splice(p.children.indexOf(this), 1); this.parent = null; }
    setAttribute(k, v) { this.attrs[k] = String(v); if (k === 'id') byId.set(v, this); } getAttribute(k) { return this.attrs[k] ?? null; } removeAttribute(k) { delete this.attrs[k]; }
    addEventListener(t, fn, o) { (this.listeners[t] ||= []).push({ fn, once: o && o.once }); }
    removeEventListener(t, fn) { this.listeners[t] = (this.listeners[t] || []).filter(l => l.fn !== fn); }
    fire(t, e = {}) { const ls = this.listeners[t] || []; this.listeners[t] = ls.filter(l => !l.once); return Promise.all(ls.map(l => l.fn({ preventDefault() {}, ...e }))); }
    scrollIntoView() {} focus() { doc.activeElement = this; this.fire('focus'); } requestSubmit() { return this.fire('submit'); }
    querySelectorAll(sel) { const cls = sel.replace(/^\./, ''), out = []; const walk = n => n.children.forEach(c => { if (c._cls.has(cls)) out.push(c); walk(c); }); walk(this); return out; }
  }
  const root = new Node('html');
  const doc = { activeElement: null, defaultView: { setTimeout: () => 0, clearTimeout() {} }, title: '', addEventListener() {}, removeEventListener() {},
    createElement: t => new Node(t), createTextNode: t => Object.assign(new Node('#text'), { _text: String(t) }), createDocumentFragment: () => new Node('#frag'),
    querySelector: s => byId.get(s.replace(/^#/, '')) || null };
  for (const id of ['name', 'desc', 'edit', 'dna', 'tab-profile', 'tab-dna', 'tab-chat', 'profile', 'chat','talk', 'talk-log', 'talk-form', 'talk-box', 'talk-err', 'not-yet']) {
    const n = new Node(id === 'talk-box' ? 'textarea' : 'div'); n.setAttribute('id', id); root.append(n);
  }
  return doc;
}
const talkFetch = answers => async (url, o = {}) => {
  if (String(url).endsWith('/talks') && o.method === 'POST') return Response.json({ id: 't1', title: 'Today', count: 0 });   // a new talk's id (P9)
  if (!String(url).endsWith('/talk')) return new Response('null', { status: 404 });
  const next = answers.shift();
  return next === 'fail' ? new Response('event: delta\ndata: {"text":"Hel"}\n\nevent: error\ndata: {"error":"down"}\n\n', { status: 200 })   // words came, then it broke
    : new Response(`event: delta\ndata: {"text":"${next}"}\n\nevent: done\ndata: {"say":"${next}"}\n\n`, { status: 200 });
};
const clara = talk => ({ id: 'c1', draft: { name: 'Clara', status: 'saved' }, dna: [], talk });
const send = async (doc, text) => { const box = doc.querySelector('#talk-box'); box.value = text; await doc.querySelector('#talk-form').fire('submit'); };
const log = doc => doc.querySelector('#talk-log');
const kinds = doc => log(doc).children.map(c => c.className);

test('§6/M4. Chat: Say hello…, the user right in .you, the answer in .agent; no First words, no Past talks', async () => {
  const doc = fakeDoc();
  await mountAgentPage({ doc, a: clara([]), store: {}, fetch: talkFetch(['Hello, I am Clara.', 'Again.']) });
  const box = doc.querySelector('#talk-box'), form = doc.querySelector('#talk-form');
  assert.equal(box.placeholder, 'Say hello to Clara…');
  box.focus(); assert.ok(form.classList.contains('breath'), 'the box breathes on its first focus');
  await box.fire('input'); assert.ok(!form.classList.contains('breath'), 'typing stills it');
  await send(doc, 'hi');
  assert.deepEqual(kinds(doc), ['event lit', 'you', 'agent']);
  assert.match(log(doc).children[0].textContent, /^Agent completed/);
  assert.equal(log(doc).children[1].textContent, 'hi');
  assert.equal(box.placeholder, 'Talk to Clara');
  await send(doc, 'more');
  assert.equal(log(doc).querySelectorAll('first-words').length, 0);
  assert.equal(log(doc).querySelectorAll('talk-line').length, 0);
  assert.doesNotMatch(log(doc).textContent, /own view|First words|Past talks/);
});

test('§6. a failed answer: the words go back in the box and the error shows', async () => {
  const doc = fakeDoc();
  await mountAgentPage({ doc, a: clara([]), store: {}, fetch: talkFetch(['fail', 'Hello.']) });
  await send(doc, 'hi');
  assert.deepEqual(kinds(doc), ['event lit']);
  assert.equal(doc.querySelector('#talk-box').value, 'hi');
  assert.equal(doc.querySelector('#talk-err').hidden, false);
  await send(doc, 'hi');
  assert.deepEqual(kinds(doc), ['event lit', 'you', 'agent']);
});

test('§4. three tabs: ←/→ wrap, Home/End, roving tabindex; ?tab=chat opens Chat', async () => {
  const doc = fakeDoc();
  await mountAgentPage({ doc, a: clara([]), store: {}, fetch: talkFetch([]) });
  const [p, d, c] = ['#tab-profile', '#tab-dna', '#tab-chat'].map(s => doc.querySelector(s));
  const on = () => [p, d, c].map(t => t.getAttribute('aria-selected'));
  assert.deepEqual(on(), ['true', 'false', 'false']);
  await p.fire('keydown', { key: 'ArrowLeft' });
  assert.deepEqual(on(), ['false', 'false', 'true'], 'wraps to Chat');
  assert.equal(c.tabIndex, 0); assert.equal(p.tabIndex, -1);
  assert.equal(doc.activeElement, c, 'keys keep focus on the tab');
  assert.ok(!doc.querySelector('#chat').hidden && doc.querySelector('#profile').hidden);
  await c.fire('keydown', { key: 'ArrowRight' }); assert.deepEqual(on(), ['true', 'false', 'false']);
  await p.fire('keydown', { key: 'End' }); assert.deepEqual(on(), ['false', 'false', 'true']);
  await c.fire('keydown', { key: 'Home' }); assert.deepEqual(on(), ['true', 'false', 'false']);
  await c.fire('click'); assert.equal(doc.activeElement, doc.querySelector('#talk-box'), 'a click on Chat: the box');

  const d2 = fakeDoc();
  await mountAgentPage({ doc: d2, a: clara([]), store: {}, tab: 'chat', fetch: talkFetch([]) });
  assert.ok(!d2.querySelector('#chat').hidden);
  assert.equal(d2.activeElement, d2.querySelector('#talk-box'));
});

test('P9 C8. a finished agent that has talked opens on Chat, its latest talk shown; ?tab=profile and never-talked stay on Profile', async () => {
  const talks = [{ id: 't2', title: 'Pricing', count: 2, createdAt: '2026-12-09T10:00:00Z', updatedAt: '2026-12-09T10:05:00Z', last: { who: 'agent', text: 'Ten.' } },
    { id: 't0', title: 'Today', count: 0, createdAt: '2026-12-10T10:00:00Z' }];
  const fetch = async url => {
    const u = String(url);
    if (u.endsWith('/talks')) return Response.json({ open: null, talks });
    if (u.endsWith('/talks/t2')) return Response.json({ id: 't2', count: 2, lines: [{ who: 'you', text: 'price?' }, { who: 'agent', text: 'Ten.' }] });
    return new Response('null', { status: 404 });
  };
  const doc = fakeDoc();
  await mountAgentPage({ doc, a: clara([]), store: {}, fetch });
  assert.ok(!doc.querySelector('#chat').hidden, 'lands on Chat');
  assert.equal(doc.activeElement, doc.querySelector('#talk-box'));
  assert.deepEqual(kinds(doc), ['you', 'agent', 'event lit'], 'the first talk, with its build line');
  assert.match(log(doc).children[1].textContent, /^Ten\./);
  assert.ok(!doc.querySelector('#chat').classList.contains('no-past'), 'the list shows');

  const d2 = fakeDoc();
  await mountAgentPage({ doc: d2, a: clara([]), store: {}, fetch, tab: 'profile' });
  assert.ok(d2.querySelector('#chat').hidden, 'an explicit Profile link stays on Profile');

  const d3 = fakeDoc();
  await mountAgentPage({ doc: d3, a: clara([]), store: {}, fetch: talkFetch([]) });
  assert.ok(d3.querySelector('#chat').hidden, 'never talked: Profile');
  assert.ok(d3.querySelector('#chat').classList.contains('no-past'), 'no list until a talk has words (C6)');
});

test('§6. merged by time: Agent built, the talk, Agent completed, later talk; untimed talk before completed', async () => {
  const fetch = async url => String(url).endsWith('/build') ? Response.json({ state: 'built', endedAt: '2026-12-01T10:00:00Z' }) : new Response('null', { status: 404 });
  const a = { ...clara([{ who: 'you', text: 'old' }, { who: 'agent', text: 'Old.' }, { who: 'you', text: 'later', at: '2026-12-01T12:00:00Z' }]), savedAt: '2026-12-01T11:00:00Z' };
  const doc = fakeDoc();
  await mountAgentPage({ doc, a, store: {}, fetch });
  assert.deepEqual(log(doc).children.map(c => c.textContent.split(' · ')[0]), ['Agent built', 'old', 'Old.', 'Agent completed', 'later']);
});

test('§6. a draft: the Not finished line, no talk; demo: sample talk and no box', async () => {
  const doc = fakeDoc();
  await mountAgentPage({ doc, a: { id: 'd', draft: { name: 'Dee', status: 'draft' }, dna: [] }, store: {}, fetch: talkFetch([]) });
  assert.equal(doc.querySelector('#not-yet').hidden, false);
  assert.equal(doc.querySelector('#talk').hidden, true);

  const d2 = fakeDoc();
  await mountAgentPage({ doc: d2, a: clara([{ who: 'you', text: 'hi' }, { who: 'agent', text: 'Hello.' }]), demo: true, store: {}, fetch: talkFetch([]) });
  assert.equal(d2.querySelector('#talk').hidden, false);
  assert.equal(d2.querySelector('#talk-form').hidden, true);
  assert.deepEqual(kinds(d2), ['you', 'agent']);
});

test('P12. the Profile draws the real capability map: three rows, no source notes', async () => {
  const map = { good: [{ text: 'Tax returns', from: ['law/tax.md'] }], medium: [], notTrained: [{ text: 'Payroll', from: [] }] };
  const fetch = async url => String(url).endsWith('/capabilities') ? Response.json({ map, stale: false }) : new Response('null', { status: 404 });
  const doc = fakeDoc();
  await mountAgentPage({ doc, a: clara([]), store: {}, fetch });
  await new Promise(r => setTimeout(r, 0));   // the map is drawn without holding up the page
  const profile = doc.querySelector('#profile'), text = profile.textContent;
  assert.equal(profile.querySelectorAll('.row').length, 3);
  assert.match(text, /Good at.*Tax returns/);
  assert.doesNotMatch(text, /from tax\.md/);
  assert.match(text, /Medium.*Nothing here yet\./);
  assert.match(text, /Not trained for.*Payroll/);
});

test('1.1–1.3. name and description in place: PUT draft?keep=1, title and face follow a rename; demo stays plain', async () => {
  const puts = [];
  const fetch = async (url, o = {}) => { if (o.method === 'PUT') { puts.push([url, JSON.parse(o.body)]); return Response.json({ ok: true }); } return new Response('null', { status: 404 }); };
  const doc = fakeDoc(); let renamed = null;
  const a = { ...clara([]), description: 'Reads tax law.', descriptionAuto: 'Reads tax law.' };
  a.draft.description = '';
  await mountAgentPage({ doc, a, store: {}, fetch, onRename: x => { renamed = nameOf(x); } });
  const name = doc.querySelector('#name'), desc = doc.querySelector('#desc');
  assert.equal(name.textContent, 'Clara'); assert.equal(name.getAttribute('aria-label'), 'Name');
  assert.equal(desc.textContent, 'Reads tax law.', 'the automatic line, same look');
  await name.fire('click'); name.textContent = 'Mira'; await name.fire('keydown', { key: 'Enter' });
  assert.deepEqual(puts[0], ['/api/agents/c1/draft?keep=1', { name: 'Mira' }]);
  assert.equal(doc.title, 'Mira · Agent Creator'); assert.equal(renamed, 'Mira');
  await desc.fire('click'); assert.equal(desc.getAttribute('data-placeholder'), 'Reads tax law.');
  desc.textContent = 'My own line.'; await desc.fire('blur');
  assert.deepEqual(puts[1], ['/api/agents/c1/draft?keep=1', { description: 'My own line.' }]);

  const d2 = fakeDoc();
  await mountAgentPage({ doc: d2, a: clara([]), demo: true, store: {}, fetch });
  assert.equal(d2.querySelector('#name').getAttribute('role'), null, 'demo: plain text');
});

test('2.5/Phase 3. a used file links to its DNA row; a skill stays text; DNA rises in only the first time', async () => {
  const fetch = async url => {
    if (String(url).endsWith('/knowledge/sources')) return Response.json({ sources: [{ path: 'docs/k.pdf', name: 'k.pdf' }] });
    return new Response('null', { status: 404 });
  };
  const doc = fakeDoc();
  await mountAgentPage({ doc, a: clara([{ who: 'you', text: 'hi' }, { who: 'agent', text: 'Hello.', used: [{ kind: 'file', name: 'k.pdf' }, { kind: 'skill', name: 'Pricing' }] }]), store: {}, fetch });
  const dna = doc.querySelector('#dna'), used = doc.querySelector('#talk-log').querySelectorAll('used')[0];
  assert.equal(used.textContent, 'Used · k.pdf, Pricing');
  const links = used.children.filter(c => c.tagName === 'a');
  assert.equal(links.length, 1); assert.equal(links[0].textContent, 'k.pdf');
  assert.ok(dna.hidden, 'Profile first');
  await links[0].fire('click');
  assert.ok(!dna.hidden, 'the link opens DNA');
  assert.ok(dna.classList.contains('enter'), 'first open: the parts rise in');
  assert.ok(dna.querySelectorAll('row-name').some(n => n.textContent === 'k.pdf' && n.classList.contains('lit')), 'its row lights');
  await doc.querySelector('#tab-profile').fire('click'); await doc.querySelector('#tab-dna').fire('click');
  assert.ok(!dna.classList.contains('enter'), 'never again');
});

