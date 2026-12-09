import { test } from 'node:test';
import assert from 'node:assert/strict';
import { partNote, madeFromFiles, mountDna } from './dna-view.js';

test('2.3. partNote: files by basename, by hand, by chat, or no file known', () => {
  const parts = [
    { text: 'You answer in short sentences.', files: ['notes/a.md', 'b.md'] },
    { text: 'Never guess a date.', by: 'hand' },
    { text: 'Be kind to beginners.', by: 'sketcher' },
  ];
  assert.deepEqual(partNote('You answer in **short** sentences.', parts), { text: 'From a.md, b.md', files: ['notes/a.md', 'b.md'] });
  assert.equal(partNote('Never guess a date.', parts).text, 'Written by you');
  assert.equal(partNote('Be kind to beginners.', parts).text, 'Written in chat');
  assert.equal(partNote('Something else entirely.', parts).text, 'No file known');
  assert.equal(partNote('', parts).text, 'No file known');
  assert.equal(partNote('Anything', undefined).text, 'No file known');
});

test('2.3. madeFromFiles drops Knowledge files and removed files', () => {
  const dna = [{ id: 'a/x.md', name: 'x.md', sizeBytes: 10 }, { id: 'k.pdf', name: 'k.pdf' }, { id: 'gone.md', state: 'removed' }, null];
  assert.deepEqual(madeFromFiles(dna, ['k.pdf']), [{ path: 'a/x.md', name: 'x.md', size: 10 }]);
  assert.deepEqual(madeFromFiles([], []), []);
});

/* A small DOM, the same as agent-page.test.mjs uses. */
function fakeDoc() {
  class Node {
    constructor(tag) { this.tagName = tag; this.children = []; this.parent = null; this.attrs = {}; this._text = ''; this.hidden = false; this.listeners = {}; this.value = '';
      const cls = new Set(); this.classList = { add: (...c) => c.forEach(x => cls.add(x)), remove: (...c) => c.forEach(x => cls.delete(x)), contains: c => cls.has(c), toggle: (c, on) => (on ?? !cls.has(c)) ? cls.add(c) : cls.delete(c) }; this._cls = cls; }
    get className() { return [...this._cls].join(' '); } set className(v) { this._cls.clear(); String(v).split(/\s+/).filter(Boolean).forEach(c => this._cls.add(c)); }
    get textContent() { return this._text + this.children.map(c => c.textContent).join(''); } set textContent(v) { this.children.forEach(c => { c.parent = null; }); this.children = []; this._text = String(v); }
    get firstElementChild() { return this.children[0] || null; }
    get offsetWidth() { return 0; }
    get isConnected() { return true; }
    _take(list) { const out = []; for (const c of list) { if (c.tagName === '#frag') out.push(...c.children.splice(0)); else out.push(c); } out.forEach(c => { if (c.parent) c.remove(); c.parent = this; }); return out; }
    append(...c) { this.children.push(...this._take(c.map(x => typeof x === 'string' ? Object.assign(new Node('#text'), { _text: x }) : x))); }
    prepend(...c) { this.children.unshift(...this._take(c)); }
    after(n) { const p = this.parent, i = p.children.indexOf(this); p._take([n]); p.children.splice(i + 1, 0, n); }
    replaceChildren(...c) { this.textContent = ''; this.append(...c); }
    remove() { if (!this.parent) return; const p = this.parent; p.children.splice(p.children.indexOf(this), 1); this.parent = null; }
    setAttribute(k, v) { this.attrs[k] = String(v); } getAttribute(k) { return this.attrs[k] ?? null; } removeAttribute(k) { delete this.attrs[k]; }
    addEventListener(t, fn, o) { (this.listeners[t] ||= []).push({ fn, once: o && o.once }); }
    fire(t, e = {}) { const ls = this.listeners[t] || []; this.listeners[t] = ls.filter(l => !l.once); return Promise.all(ls.map(l => l.fn({ preventDefault() {}, ...e }))); }
    scrollIntoView() {} focus() { doc.activeElement = this; this.fire('focus'); } click() { return this.fire('click'); }
    querySelectorAll(sel) { const cls = sel.replace(/^\./, ''), out = []; const walk = n => n.children.forEach(c => { if (c._cls.has(cls)) out.push(c); walk(c); }); walk(this); return out; }
  }
  const doc = { activeElement: null, defaultView: { setTimeout: () => 0, clearTimeout: () => {}, setInterval: () => 0, clearInterval: () => {} },
    createElement: t => new Node(t), createTextNode: t => Object.assign(new Node('#text'), { _text: String(t) }), createDocumentFragment: () => new Node('#frag') };
  return doc;
}
const json = v => new Response(JSON.stringify(v), { status: 200, headers: { 'content-type': 'application/json' } });
const fakeFetch = (routes, calls = []) => async (url, o = {}) => {
  const method = o.method || 'GET', key = method + ' ' + String(url).replace('/api/agents/c1', '');
  calls.push(key);
  for (const [k, v] of Object.entries(routes)) if (key.startsWith(k)) return json(typeof v === 'function' ? v() : v);
  return new Response('null', { status: 404 });
};
const titles = host => host.children.map(s => s.children[0].textContent);
const mount = (doc, fetch, extra = {}) => { const host = doc.createElement('div'); return mountDna({ doc, host, fetch, base: '/api/agents/c1', name: () => 'Clara', instructions: 'Be brief.', ...extra }).then(api => ({ api, host })); };

test('2.2. no Skills part when there are none; one when there are', async () => {
  const none = await mount(fakeDoc(), fakeFetch({}));
  assert.deepEqual(titles(none.host), ['Instructions', 'Made from', 'RAG files', 'Quality']);
  const some = await mount(fakeDoc(), fakeFetch({ 'GET /skills': { skills: [{ id: 's1', name: 'Pricing', fileCount: 2 }] } }));
  assert.deepEqual(titles(some.host), ['Instructions', 'Skills', 'Made from', 'RAG files', 'Quality']);
  assert.equal(some.host.querySelectorAll('.skill')[0].textContent, 'Pricing · 2 files');
});

test('2.3. Made from leaves out what is in Knowledge; rowFor finds a row by its full path only (G22)', async () => {
  const fetch = fakeFetch({ 'GET /knowledge/sources': { sources: [{ path: 'docs/k.pdf', name: 'k.pdf' }] } });
  const { api, host } = await mount(fakeDoc(), fetch, { dna: [{ id: 'docs/k.pdf', name: 'k.pdf' }, { id: 'a/x.md', name: 'x.md' }] });
  const [made, rag] = [host.children[1], host.children[2]];
  assert.deepEqual(made.querySelectorAll('row-name').map(n => n.textContent), ['x.md']);
  assert.deepEqual(rag.querySelectorAll('row-name').map(n => n.textContent), ['k.pdf']);
  assert.equal(api.rowFor('docs/k.pdf').path, 'docs/k.pdf');
  assert.equal(api.rowFor('a/x.md').path, 'a/x.md');
  assert.equal(api.rowFor('k.pdf'), null);
  assert.equal(api.rowFor('nope.md'), null);
  assert.deepEqual(host.querySelectorAll('row-folder'), [], 'no folder while names are unique');
});

test('G22. two rows with the same name each show their folder in quiet text', async () => {
  const fetch = fakeFetch({ 'GET /knowledge/sources': { sources: [{ path: 'Module 1/notes.pdf', name: 'notes.pdf' }, { path: 'Module 2/notes.pdf', name: 'notes.pdf' }, { path: 'k.pdf' }] } });
  const { api, host } = await mount(fakeDoc(), fetch);
  assert.notEqual(api.rowFor('Module 1/notes.pdf'), api.rowFor('Module 2/notes.pdf'));
  assert.deepEqual(host.querySelectorAll('row-folder').map(n => n.textContent), ['Module 1', 'Module 2']);
  assert.deepEqual(api.rowFor('Module 2/notes.pdf').li.children.slice(0, 2).map(n => n.textContent), ['notes.pdf', 'Module 2']);
});

/* Add… with picked files: the input's change, and the calls it makes. */
const pick = async (host, files) => {
  const input = host.children[2].querySelectorAll('add-line')[0].children[1];
  input.files = files;
  await input.fire('change');
};
const rowText = li => li.children.map(n => n.textContent);

test('G23. a failed Add keeps its row: Couldn’t add it · Try again (Adding…) · Leave out', async () => {
  let fail = true; const calls = [];
  const routes = { 'POST /sections/knowledge/files': () => { if (fail) throw new Error('down'); return { ok: true }; }, 'PUT /sources': { ok: true }, 'POST /workflows/knowledge': {}, 'DELETE /knowledge/sources': { ok: true } };
  const base = fakeFetch(routes, calls);
  const fetch = async (u, o) => { try { return await base(u, o); } catch { return new Response('no', { status: 500 }); } };
  const { api, host } = await mount(fakeDoc(), fetch);
  await pick(host, [{ name: 'notes.pdf', size: 10 }]);
  const row = api.rowFor('notes.pdf');
  assert.ok(row, 'the row stays');
  assert.deepEqual(rowText(row.li), ['notes.pdf', 'Couldn’t add it', 'Try again', 'Leave out']);
  assert.ok(!calls.some(c => c.startsWith('POST /workflows')), 'no run for a file that did not get in');
  fail = false;
  const again = row.li.children[2].click();
  assert.deepEqual(rowText(row.li), ['notes.pdf', 'Adding…']);
  await again;
  assert.ok(calls.includes('PUT /sources?path=notes.pdf'));
  assert.ok(!rowText(row.li).includes('Couldn’t add it'));
});

test('G23. Leave out takes the failed row away', async () => {
  const fetch = fakeFetch({});
  const { api, host } = await mount(fakeDoc(), fetch);
  await pick(host, [{ name: 'notes.pdf', size: 10 }]);
  const row = api.rowFor('notes.pdf');
  await row.li.children[3].click();
  assert.equal(api.rowFor('notes.pdf'), null);
  assert.equal(host.children[2].querySelectorAll('file-row').length, 0);
});

test('G2. in a plain browser a file over 50 MB is not sent: Too big · Add it in the app · Leave out', async () => {
  const calls = [];
  const fetch = fakeFetch({ 'POST /sections/knowledge/files': { ok: true }, 'PUT /sources': { ok: true } }, calls);
  const { api, host } = await mount(fakeDoc(), fetch);
  await pick(host, [{ name: 'talk.mp4', size: 60 * 1024 * 1024 }]);
  const row = api.rowFor('talk.mp4');
  assert.deepEqual(rowText(row.li), ['talk.mp4', 'Too big to send from a browser · Add it in the app', 'Leave out']);
  assert.ok(!calls.some(c => c.startsWith('POST /sections') || c.startsWith('PUT /sources')), 'nothing sent');
  await row.li.children[2].click();
  assert.equal(api.rowFor('talk.mp4'), null);
});

test('G2. inside the Mac app Add opens the Mac file picker: real paths, joined like a drop, no 50 MB limit, no bytes sent', async () => {
  const calls = [], bodies = [];
  const big = { path: '/Users/me/Talks/talk.mp4', name: 'talk.mp4', size: 2e9 };
  const base = fakeFetch({ 'GET /api/app': { app: true }, 'POST /api/pick-files': { files: [big] }, 'POST /sections/knowledge/files': { ok: true }, 'POST /workflows/knowledge': {} }, calls);
  const fetch = (u, o = {}) => { if (o.body) bodies.push(o.body); return base(u, o); };
  const { api, host } = await mount(fakeDoc(), fetch);
  let browserPicker = false;
  host.children[2].querySelectorAll('add-line')[0].children[1].click = () => { browserPicker = true; };
  await host.children[2].querySelectorAll('add')[0].click();
  assert.equal(browserPicker, false);
  assert.ok(calls.includes('POST /api/pick-files'));
  assert.equal(api.rowFor(big.path).name, 'talk.mp4');
  assert.ok(bodies.includes(JSON.stringify({ files: [{ path: big.path, size: big.size }] })));
  assert.ok(!calls.some(c => c.startsWith('PUT /sources')), 'no save-then-run path');
});

test('G2. in a plain browser Add opens the browser’s own picker; a cancelled Mac picker adds nothing', async () => {
  const { host } = await mount(fakeDoc(), fakeFetch({ 'GET /api/app': { app: false } }));
  let browserPicker = false;
  host.children[2].querySelectorAll('add-line')[0].children[1].click = () => { browserPicker = true; };
  await host.children[2].querySelectorAll('add')[0].click();
  assert.equal(browserPicker, true);
  const calls = [];
  const inApp = await mount(fakeDoc(), fakeFetch({ 'GET /api/app': { app: true }, 'POST /api/pick-files': { cancelled: true } }, calls));
  await inApp.host.children[2].querySelectorAll('add')[0].click();
  assert.equal(inApp.host.children[2].querySelectorAll('file-row').length, 0);
  assert.ok(!calls.some(c => c.startsWith('POST /sections')));
});

test('2.4. RAG Remove calls DELETE and the row is taken out', async () => {
  const calls = [];
  const fetch = fakeFetch({ 'GET /knowledge/sources': { sources: [{ path: 'k.pdf', name: 'k.pdf' }] }, 'DELETE /knowledge/sources': { ok: true } }, calls);
  const { api, host } = await mount(fakeDoc(), fetch);
  const row = api.rowFor('k.pdf');
  assert.equal(row.state, 'rest');
  await host.querySelectorAll('row-verb')[0].fire('click');
  assert.ok(calls.includes('DELETE /knowledge/sources?path=k.pdf'));
  assert.equal(row.state, 'removed');
});

test('empty parts say so in plain words', async () => {
  const { host } = await mount(fakeDoc(), fakeFetch({}));
  const nones = host.querySelectorAll('none').filter(n => !n.hidden).map(n => n.textContent);
  assert.deepEqual(nones, ['No files yet', 'None in Knowledge']);
});

test('F1.2. With a run host the line lives there (not under RAG files), and the host shows only with the line', async () => {
  const doc = fakeDoc(), runHost = doc.createElement('section'); runHost.hidden = true;
  const running = { state: 'running', plan: { files: [{ path: 'a.mp3', name: 'a.mp3', kind: 'audio', durationSec: 60 }], toDo: 1, alreadyText: 0 }, files: {} };
  const routes = { 'GET /workflows/knowledge': running, 'POST /workflows/knowledge': {} };
  const { api, host } = await mount(doc, fakeFetch(routes), { runHost });
  await api.resumed;
  assert.equal(runHost.querySelectorAll('run-line').length, 1);
  assert.equal(host.querySelectorAll('run-line').length, 0);
  assert.equal(runHost.hidden, false);
  const idle = fakeDoc(), quiet = idle.createElement('section'); quiet.hidden = true;
  const still = await mount(idle, fakeFetch({ 'GET /workflows/knowledge': { state: 'idle' } }), { runHost: quiet });
  await still.api.resumed;
  assert.equal(quiet.hidden, true, 'idle: no line, no empty header strip');
});
