// talk-history.js: design/chat-history.md §4-§8, §10.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { tinyDoc } from './tiny-dom.test-helper.mjs';
import { mountTalkHistory } from './talk-history.js';

const summary = (id, extra = {}) => ({ id, title: `Talk ${id}`, named: false, createdAt: '2026-12-01T09:00:00Z', updatedAt: '2026-12-10T09:00:00Z', count: 2, last: { who: 'agent', text: `end of ${id}` }, ...extra });
const json = (body, status = 200) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } });
const sse = say => new Response(`event: done\ndata: ${JSON.stringify({ say, used: [], sources: [] })}\n\n`, { status: 200 });

/* A fake server: talks by id with their lines; records every request. */
function server(talks, lines = {}) {
  const calls = [];
  const fetch = async (url, init = {}) => {
    const method = init.method || 'GET', body = init.body ? JSON.parse(init.body) : null;
    calls.push({ method, url, body });
    const m = url.match(/\/talks\/([^/?]+)$/);
    if (url.endsWith('/talk')) return sse('ok');
    if (method === 'GET' && url.includes('/talks?q=')) return json(talks.filter(t => (lines[t.id] || []).some(l => l.text.includes('breath'))).map(t => ({ ...t, line: lines[t.id][0] })));
    if (method === 'GET' && url.endsWith('/talks')) return json({ open: talks[0] && talks[0].id, talks });
    if (method === 'POST' && url.endsWith('/talks')) { const s = summary('new', { count: 0 }); return json(s); }
    if (m && method === 'GET') { const t = talks.find(x => x.id === m[1]); return t ? json({ ...t, lines: lines[t.id] || [] }) : json({ error: 'gone' }, 404); }
    if (m && method === 'DELETE') { return json({ open: talks.find(x => x.id !== m[1]) ? talks.find(x => x.id !== m[1]).id : null }); }
    if (m && method === 'PUT') return json({ ...talks.find(x => x.id === m[1]), title: body.title, named: true });
    return json({}, 500);
  };
  return { fetch, calls };
}

function setup(srv, extra = {}) {
  const doc = tinyDoc();
  doc.createDocumentFragment = () => doc.createElement('span');
  const pane = doc.createElement('section'), talkEl = doc.createElement('div'), log = doc.createElement('div'), form = doc.createElement('form'),
    box = doc.createElement('textarea'), err = doc.createElement('p');
  err.hidden = true; form.append(box); talkEl.append(log, form, err); pane.append(talkEl); doc.body.append(pane);
  form.requestSubmit = () => form.dispatch('submit');
  const win = { setTimeout: (f, ms) => setTimeout(f, ms), clearTimeout: t => clearTimeout(t) };
  const h = mountTalkHistory({ doc, fetch: srv.fetch, id: 'a1', name: () => 'Rex', chat: pane, log, form, box, err, win, wide: () => true,
    events: [{ words: 'Agent built', at: null, lit: true }], ...extra });
  return { doc, pane, log, form, box, err, h };
}
const say = async (s, text) => { s.box.value = text; await s.form.listeners.submit.at(-1)({ preventDefault() {} }); await tick(); };
const tick = () => new Promise(r => setTimeout(r, 0));
const rows = s => s.pane.querySelectorAll('.talk-row');
const words = s => s.log.children.map(c => c.textContent);

test('§4 carry on: the open talk is drawn, its row has the dot, no extra request', async () => {
  const talks = [summary('b'), summary('a', { createdAt: '2026-11-01T09:00:00Z' })];
  const srv = server(talks);
  const s = setup(srv, { talk: [{ who: 'you', text: 'hi' }, { who: 'agent', text: 'hello' }], past: { open: 'b', talks } });
  await s.h.ready;
  assert.equal(s.h.shownId(), 'b');
  assert.deepEqual(words(s), ['hi', 'hello'], 'b is not the first talk: no build lines');
  assert.equal(rows(s).length, 2);
  assert.equal(rows(s)[0].getAttribute('aria-current'), 'true');
  assert.equal(s.box.placeholder, 'Talk to Rex', 'C3');
  assert.equal(srv.calls.length, 0);
  assert.equal(s.pane.classList.contains('no-past'), false);
});

test('C4: an empty open talk with older words lands in the newest with words, read only', async () => {
  const talks = [summary('empty', { count: 0 }), summary('b')];
  const srv = server(talks, { b: [{ who: 'you', text: 'old words' }] });
  const s = setup(srv, { talk: [], past: { open: 'empty', talks } });
  await s.h.ready;
  assert.equal(s.h.shownId(), 'b');
  assert.deepEqual(srv.calls.map(c => c.method + ' ' + c.url), ['GET /api/agents/a1/talks/b']);
  assert.ok(words(s).includes('old words'));
});

test('C6: no talk with words: no rail, a fresh talk with the build lines; first send asks for an id', async () => {
  const srv = server([]);
  const s = setup(srv, { talk: [], past: { open: null, talks: [] } });
  await s.h.ready;
  assert.equal(s.pane.classList.contains('no-past'), true);
  assert.equal(s.h.fresh(), true);
  assert.deepEqual(words(s), ['Agent built']);
  assert.equal(s.box.placeholder, 'Say hello to Rex…');
  await say(s, 'hello');
  const posts = srv.calls.filter(c => c.method === 'POST');
  assert.equal(posts[0].url, '/api/agents/a1/talks');
  assert.deepEqual(posts[1].body, { message: 'hello', talkId: 'new' });
  assert.equal(s.h.shownId(), 'new');
  assert.equal(s.h.fresh(), false);
});

test('§5 New talk: no request, pane cleared, New talk hidden, ⌘N again does nothing', async () => {
  const talks = [summary('b')];
  const srv = server(talks);
  const s = setup(srv, { talk: [{ who: 'you', text: 'hi' }], past: { open: 'b', talks } });
  await s.h.ready;
  let prevented = false;
  for (const f of s.doc.listeners.keydown) f({ key: 'n', metaKey: true, preventDefault() { prevented = true; } });
  assert.equal(prevented, true);
  assert.equal(srv.calls.length, 0);
  assert.equal(s.log.children.length, 0);
  assert.equal(s.h.shownId(), null);
  assert.equal(s.pane.querySelector('.talk-switch-line .talk-new').style.visibility, 'hidden');
  assert.equal(s.h.newTalk(), false, 'C2');
  assert.equal(rows(s)[0].getAttribute('aria-current'), 'false', 'the dot left the list');
  assert.equal(s.doc.activeElement, s.box);
});

test('§6 open a past row: read, swap, box focused; send carries that id; 404 refreshes', async () => {
  const talks = [summary('b'), summary('a', { createdAt: '2026-11-01T09:00:00Z' })];
  const srv = server(talks, { a: [{ who: 'you', text: 'first' }] });
  const s = setup(srv, { talk: [{ who: 'you', text: 'hi' }], past: { open: 'b', talks } });
  await s.h.ready;
  rows(s)[1].dispatch('click', { detail: 1 }); await tick();
  assert.equal(s.h.shownId(), 'a');
  assert.deepEqual(words(s), ['Agent built', 'first'], 'the first talk shows the build lines');
  assert.equal(s.doc.activeElement, s.box);
  assert.equal(rows(s)[1].getAttribute('aria-current'), 'true');
  assert.equal(srv.calls.length, 1, 'opening only reads');
  await say(s, 'more');
  assert.deepEqual(srv.calls.find(c => c.url.endsWith('/talk')).body, { message: 'more', talkId: 'a' });
  const before = srv.calls.length;
  assert.equal(await s.h.open('gone'), false);
  await tick();
  assert.equal(srv.calls[before + 1].url, '/api/agents/a1/talks', '404 refreshes the list');
  assert.equal(s.h.shownId(), 'a', 'the pane stays');
});

test('§6 a cut talk starts with the quiet line', async () => {
  const talks = [summary('b', { count: 200 })];
  const s = setup(server(talks, { b: [{ who: 'you', text: 'x' }] }), { talk: [], past: { open: 'none', talks } });
  await s.h.ready;
  assert.equal(s.log.children[0].className, 'talk-cut');
  assert.equal(s.log.children[0].textContent, 'Earlier lines aren’t kept');
});

test('§7 opening a search hit marks the matched words, then unwraps them', async () => {
  const talks = [summary('b'), summary('a')];
  const srv = server(talks, { a: [{ who: 'you', text: 'three breath steps' }] });
  const s = setup(srv, { talk: [{ who: 'you', text: 'hi' }], past: { open: 'b', talks }, reduced: true });
  await s.h.ready;
  await s.h.open('a', { q: 'breath' });
  const m = s.log.querySelector('mark.hit');
  assert.equal(m.textContent, 'breath');
  await new Promise(r => setTimeout(r, 1250));
  assert.equal(s.log.querySelector('mark.hit'), null);
  assert.ok(words(s).includes('three breath steps'));
});

test('§3.3 delete the talk on screen: the server’s open talk is shown', async () => {
  const talks = [summary('b'), summary('a')];
  const srv = server(talks, { a: [{ who: 'you', text: 'kept' }] });
  const s = setup(srv, { talk: [{ who: 'you', text: 'hi' }], past: { open: 'b', talks } });
  await s.h.ready;
  s.pane.querySelectorAll('.talk-more')[0].dispatch('click');
  s.pane.querySelector('.talk-menu').children[1].dispatch('click');
  await s.pane.querySelector('.talk-confirm .danger').listeners.click[0]();
  await tick();
  assert.ok(srv.calls.some(c => c.method === 'DELETE' && c.url.endsWith('/talks/b')));
  assert.equal(s.h.shownId(), 'a');
  assert.ok(words(s).includes('kept'));
});

test('§10 the list failed: one quiet line, the talk still works', async () => {
  const s = setup(server([]), { talk: [{ who: 'you', text: 'hi' }], past: null });
  await s.h.ready;
  assert.match(s.pane.querySelector('.talk-note').textContent, /Past talks couldn’t load/);
  assert.deepEqual(words(s), ['Agent built', 'hi']);
});

test('§8 keys only on the Chat tab; Esc stops a running answer; narrow ⌘F opens the sheet', async () => {
  const talks = [summary('b'), summary('a')];
  let chatOn = false;
  const s = setup(server(talks), { talk: [{ who: 'you', text: 'hi' }], past: { open: 'b', talks }, isChat: () => chatOn, wide: () => false });
  await s.h.ready;
  const key = (k, mods = {}) => { for (const f of s.doc.listeners.keydown) f({ key: k, ...mods, preventDefault() {} }); };
  key('n', { metaKey: true });
  assert.equal(s.h.shownId(), 'b', 'not on Chat: nothing');
  chatOn = true;
  key('f', { metaKey: true });
  assert.equal(s.pane.classList.contains('listing'), true);
  assert.equal(s.pane.querySelector('.talk-switch').getAttribute('aria-expanded'), 'true');
  key('Escape');
  assert.equal(s.pane.classList.contains('listing'), false);
  assert.equal(s.doc.activeElement, s.box);
  let stopped = 0; const c = s.h.chat(); c.stop = () => (++stopped, true);
  key('Escape');
  assert.equal(stopped, 1);
});

test('destroy removes the keys', async () => {
  const s = setup(server([]), { talk: [], past: { open: null, talks: [] } });
  s.h.destroy();
  assert.equal(s.doc.listeners.keydown.length, 0);
});
