// The agent page's pure rules: design/agent-page.md.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { nameOf } from './agent-list.js';
import { dnaSections, usedLine, whereFrom, editHref, canTalk, streamTalk,
  hasAnswered, talkPlaceholder, isoDay, firstWordsText, firstWordsState, keepFirstWords, mountAgentPage } from './agent-page.js';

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

test('P8. Where from lists each passage with its file; none is the agent\'s own view', () => {
  assert.deepEqual(whereFrom([{ file: 'a.md', passage: 'one' }, { file: 'b.md', passage: '' }, null], 'Coach'), {
    label: 'Where from', passages: [{ file: 'a.md', passage: 'one' }],
  });
  assert.deepEqual(whereFrom([], 'Coach'), { label: "Coach's own view · no reference", passages: [] });
  assert.deepEqual(whereFrom(undefined, 'Coach').passages, []);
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

test('M5. the date reads "First words · 30 Nov", from the local ISO day', () => {
  assert.equal(isoDay(new Date(2026, 10, 30, 23, 59)), '2026-11-30');
  assert.equal(isoDay(new Date(2026, 0, 5)), '2026-01-05');
  assert.equal(firstWordsText('2026-11-30'), 'First words · 30 Nov');
  assert.equal(firstWordsText('2027-01-05'), 'First words · 5 Jan');
});

test('M5. who gets a mark: due when never answered; still after a reload; none for older agents (W6)', () => {
  const said = [{ who: 'you', text: 'hi' }, { who: 'agent', text: 'Hello.' }];
  assert.deepEqual(firstWordsState({}, 'a', []), { mode: 'due' });
  assert.deepEqual(firstWordsState({}, 'a', said), { mode: 'none' }, 'answers from before this shipped: never faked');
  const store = {}; keepFirstWords(store, 'a', new Date(2026, 10, 30));
  assert.equal(store['talk.first.a'], '2026-11-30');
  assert.deepEqual(firstWordsState(store, 'a', said), { mode: 'still', iso: '2026-11-30' });
});

/* A small DOM, just enough for mountAgentPage (no DOM library in this repo). */
function fakeDoc() {
  const byId = new Map();
  class Node {
    constructor(tag) { this.tagName = tag; this.children = []; this.parent = null; this.attrs = {}; this._text = ''; this.hidden = false; this.listeners = {}; this.placeholder = ''; this.value = '';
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
    fire(t, e = {}) { const ls = this.listeners[t] || []; this.listeners[t] = ls.filter(l => !l.once); return Promise.all(ls.map(l => l.fn({ preventDefault() {}, ...e }))); }
    scrollIntoView() {} focus() { doc.activeElement = this; this.fire('focus'); } requestSubmit() { return this.fire('submit'); }
    querySelectorAll(sel) { const cls = sel.replace(/^\./, ''), out = []; const walk = n => n.children.forEach(c => { if (c._cls.has(cls)) out.push(c); walk(c); }); walk(this); return out; }
  }
  const root = new Node('html');
  const doc = { activeElement: null, defaultView: { setTimeout: () => 0 }, title: '',
    createElement: t => new Node(t), createTextNode: t => Object.assign(new Node('#text'), { _text: String(t) }), createDocumentFragment: () => new Node('#frag'),
    querySelector: s => byId.get(s.replace(/^#/, '')) || null };
  for (const id of ['name', 'desc', 'edit', 'dna', 'tab-profile', 'tab-dna', 'profile', 'talk', 'talk-log', 'talk-form', 'talk-box', 'talk-err', 'not-yet']) {
    const n = new Node(id === 'talk-box' ? 'textarea' : 'div'); n.setAttribute('id', id); root.append(n);
  }
  return doc;
}
const talkFetch = answers => async url => {
  if (!String(url).endsWith('/talk')) return new Response('null', { status: 404 });
  const next = answers.shift();
  return next === 'fail' ? new Response('event: delta\ndata: {"text":"Hel"}\n\nevent: error\ndata: {"error":"down"}\n\n', { status: 200 })   // words came, then it broke
    : new Response(`event: delta\ndata: {"text":"${next}"}\n\nevent: done\ndata: {"say":"${next}"}\n\n`, { status: 200 });
};
const clara = talk => ({ id: 'c1', draft: { name: 'Clara', status: 'saved' }, dna: [], talk });
const send = async (doc, text) => { const box = doc.querySelector('#talk-box'); box.value = text; await doc.querySelector('#talk-form').fire('submit'); };
const marks = doc => doc.querySelector('#talk-log').querySelectorAll('.first-words');

test('M4/M5. a new agent: Say hello…, the mark sits in the first answer, is kept once, and the second answer gets none', async () => {
  const doc = fakeDoc(), store = {};
  await mountAgentPage({ doc, a: clara([]), store, fetch: talkFetch(['Hello, I am Clara.', 'Again.']) });
  const box = doc.querySelector('#talk-box'), form = doc.querySelector('#talk-form');
  assert.equal(box.placeholder, 'Say hello to Clara…');
  box.focus(); assert.ok(form.classList.contains('breath'), 'the box breathes on its first focus');
  await box.fire('input'); assert.ok(!form.classList.contains('breath'), 'typing stills it');
  await send(doc, 'hi');
  const ms = marks(doc);
  assert.equal(ms.length, 1);
  assert.equal(ms[0].textContent, firstWordsText(isoDay()));
  assert.equal(ms[0].getAttribute('role'), 'note');
  assert.ok(ms[0].parent.classList.contains('agent'), 'a child of the reply');
  assert.equal(ms[0].parent.children[0], ms[0], 'its first child: the answer never jumps');
  assert.ok(ms[0].classList.contains('lit'), 'it lights the first time');
  assert.equal(store['talk.first.c1'], isoDay());
  assert.equal(box.placeholder, 'Talk to Clara');
  await send(doc, 'more');
  assert.equal(marks(doc).length, 1, 'never on the second answer');
});

test('M5/W3. a failed first answer: no mark, nothing kept, Say hello stays; the next success gets it', async () => {
  const doc = fakeDoc(), store = {};
  await mountAgentPage({ doc, a: clara([]), store, fetch: talkFetch(['fail', 'Hello.']) });
  await send(doc, 'hi');
  assert.equal(marks(doc).length, 0, 'the mark went with the removed reply');
  assert.equal(store['talk.first.c1'], undefined);
  assert.equal(doc.querySelector('#talk-box').placeholder, 'Say hello to Clara…');
  assert.equal(doc.querySelector('#talk-box').value, 'hi', 'the words are back in the box');
  await send(doc, 'hi');
  assert.equal(marks(doc).length, 1);
  assert.equal(store['talk.first.c1'], isoDay());
});

test('M5. after a reload: one mark, still, above the same first answer; reduced motion never lights', async () => {
  const store = { 'talk.first.c1': '2026-11-30' };
  const talk = [{ who: 'you', text: 'hi' }, { who: 'agent', text: 'Hello.' }, { who: 'you', text: 'x' }, { who: 'agent', text: 'y' }];
  const doc = fakeDoc();
  await mountAgentPage({ doc, a: clara(talk), store, fetch: talkFetch([]) });
  const ms = marks(doc);
  assert.equal(ms.length, 1);
  assert.equal(ms[0].textContent, 'First words · 30 Nov');
  assert.ok(!ms[0].classList.contains('lit'), 'no fade on reload');
  assert.equal(ms[0].parent, doc.querySelector('#talk-log').children[1], 'above the first agent turn');
  assert.equal(doc.querySelector('#talk-box').placeholder, 'Talk to Clara');
  doc.querySelector('#talk-box').focus();
  assert.ok(!doc.querySelector('#talk-form').classList.contains('breath'), 'no breath once it has answered');

  const d2 = fakeDoc();
  await mountAgentPage({ doc: d2, a: clara([]), store: {}, reduced: true, fetch: talkFetch(['Hi.']) });
  d2.querySelector('#talk-box').focus();
  assert.ok(!d2.querySelector('#talk-form').classList.contains('breath'), 'Reduce Motion: no breath');
  await send(d2, 'hi');
  assert.equal(marks(d2).length, 1, 'Reduce Motion: the mark is still there');
  assert.ok(!marks(d2)[0].classList.contains('lit'), 'Reduce Motion: no glow');
});

test('P12. the Profile draws the real capability map: three rows, each line with its files', async () => {
  const map = { good: [{ text: 'Tax returns', from: ['law/tax.md'] }], medium: [], notTrained: [{ text: 'Payroll', from: [] }] };
  const fetch = async url => String(url).endsWith('/capabilities') ? Response.json({ map, stale: false }) : new Response('null', { status: 404 });
  const doc = fakeDoc();
  await mountAgentPage({ doc, a: clara([]), store: {}, fetch });
  await new Promise(r => setTimeout(r, 0));   // the map is drawn without holding up the page
  const profile = doc.querySelector('#profile'), text = profile.textContent;
  assert.equal(profile.querySelectorAll('.row').length, 3);
  assert.match(text, /Good at.*Tax returns · from tax\.md/);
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

test('W6. an agent with answers from before this shipped never gets a mark', async () => {
  const doc = fakeDoc(), store = {};
  await mountAgentPage({ doc, a: clara([{ who: 'you', text: 'hi' }, { who: 'agent', text: 'Hello.' }]), store, fetch: talkFetch(['More.']) });
  await send(doc, 'again');
  assert.equal(marks(doc).length, 0);
  assert.equal(store['talk.first.c1'], undefined);
});
