// The quiet Home button in agent design; drafts always open in agent design with their Sketcher chat.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { pendingFields, leaveDesign, mountHome, LEAVE_WAIT } from './home-button.js';
import { isDraft, openHref, designHref } from './agent-list.js';
import { editHref } from './agent-page.js';
const read = f => readFileSync(new URL(f, import.meta.url), 'utf8');
const NEW = read('./new-agent.html'), LEFT = read('./left-side.js'), HOME = read('./agent-home.html'), PAGE = read('./agent-page.html');

const fakeFetch = (reply = { id: 'a1', isDraft: true }, status = 200) => {
  const calls = [];
  const f = async (url, init) => { calls.push({ url, init }); return new Response(JSON.stringify(reply), { status }); };
  f.calls = calls; return f;
};

test('pending words: only the name being typed, tidied; nothing typed sends nothing', () => {
  assert.deepEqual(pendingFields({ editing: true, typed: '  Rosa \n Two ' }), { name: 'Rosa Two' });
  assert.deepEqual(pendingFields({ editing: true, typed: '   ' }), {});
  assert.deepEqual(pendingFields({ editing: false, typed: 'Rosa' }), {});
  assert.deepEqual(pendingFields(), {});
});

test('leave: POST /api/agents/:id/leave with the pending words, kept alive, returns the Home row', async () => {
  const f = fakeFetch();
  const row = await leaveDesign({ fetch: f, id: 'a 1', fields: { name: 'Rosa' } });
  assert.deepEqual(row, { id: 'a1', isDraft: true });
  assert.equal(f.calls.length, 1);
  assert.equal(f.calls[0].url, '/api/agents/a%201/leave');
  assert.equal(f.calls[0].init.method, 'POST');
  assert.equal(f.calls[0].init.keepalive, true);
  assert.deepEqual(JSON.parse(f.calls[0].init.body), { name: 'Rosa' });
});

test('leave never blocks going home: no agent, an error, a bad status or a slow server all give null', async () => {
  const f = fakeFetch();
  assert.equal(await leaveDesign({ fetch: f, id: null }), null);
  assert.equal(f.calls.length, 0, 'no agent yet: nothing to save');
  assert.equal(await leaveDesign({ fetch: async () => { throw new Error('offline'); }, id: 'x' }), null);
  assert.equal(await leaveDesign({ fetch: () => { throw new Error('sync'); }, id: 'x' }), null);
  assert.equal(await leaveDesign({ fetch: fakeFetch({ error: 'no' }, 404), id: 'x' }), null);
  let waited = 0;
  const slow = await leaveDesign({ fetch: () => new Promise(() => {}), id: 'x', timer: (fn, ms) => { waited = ms; fn(); } });
  assert.equal(slow, null);
  assert.equal(waited, LEAVE_WAIT);
});

const fakeLink = href => Object.assign(new EventTarget(), { getAttribute: k => (k === 'href' ? href : null) });
const click = link => { const e = new Event('click', { cancelable: true }); link.dispatchEvent(e); return e; };

test('the Home link saves first, then goes home; a second click or Esc does not leave twice', async () => {
  const f = fakeFetch(), link = fakeLink('/'), went = [];
  const way = mountHome({ link, fetch: f, agentId: () => 'a1', go: h => went.push(h) });
  const e = click(link);
  assert.equal(e.defaultPrevented, true, 'the page does not jump away before the save');
  click(link); await way.home();
  assert.equal(f.calls.length, 1);
  assert.deepEqual(went, ['/']);
});

test('the name being typed goes along, read on pointerdown before it loses focus', async () => {
  const f = fakeFetch(), link = fakeLink('/');
  let editing = true;
  mountHome({ link, fetch: f, agentId: () => 'a1', pending: () => pendingFields({ editing, typed: 'New Name' }), go: () => {} });
  link.dispatchEvent(new Event('pointerdown'));
  editing = false;   // the blur that the press causes
  click(link); await new Promise(r => setTimeout(r, 0));
  assert.deepEqual(JSON.parse(f.calls[0].init.body), { name: 'New Name' });
});

test('flush (Settings) runs before going home, and a failed or thrown flush still goes home', async () => {
  const order = [];
  const way = mountHome({ link: fakeLink('/'), fetch: fakeFetch(), flush: async () => { order.push('flush'); }, go: h => order.push(h) });
  await way.home();
  assert.deepEqual(order, ['flush', '/']);
  for (const flush of [async () => { throw new Error('500'); }, () => { throw new Error('sync'); }, () => Promise.reject(new Error('x'))]) {
    const went = [];
    await mountHome({ link: fakeLink('/'), fetch: fakeFetch(), flush, go: h => went.push(h) }).home();
    assert.deepEqual(went, ['/'], 'leaving never blocks');
  }
});

test('no flush: agent design behaves as before (one /leave, then home)', async () => {
  const f = fakeFetch(), went = [];
  await mountHome({ link: fakeLink('/'), fetch: f, agentId: () => 'a1', go: h => went.push(h) }).home();
  assert.equal(f.calls.length, 1);
  assert.match(f.calls[0].url, /\/leave$/);
  assert.deepEqual(went, ['/']);
});

test('the page: a quiet Home link top-left, gone while Sketcher is open, glows on hover and focus', () => {
  assert.match(NEW, /<a id="home" href="\/" aria-label="Home">/);
  assert.match(NEW, /#home \{[^}]*position: fixed; left: 12px; top: 12px; z-index: 3;[^}]*opacity: \.18;/);
  assert.match(NEW, /#home:hover, #home:focus-visible \{ opacity: 1; filter: drop-shadow/);
  assert.match(NEW, /body\.sketching #home \{ visibility: hidden;/);
  assert.match(NEW, /@media \(prefers-reduced-motion: reduce\) \{\n\s+#home \{ transition: none; \}/);
  assert.match(LEFT, /function openPanel\(\) \{[\s\S]*?doc\.body\.classList\.add\('sketching'\)[\s\S]*?\n {2}\}/);
  assert.match(LEFT, /function closePanel\(\) \{[\s\S]*?doc\.body\.classList\.remove\('sketching'\)/);
});

test('the page: the Home link and Esc share one way home, through /leave', () => {
  assert.match(NEW, /import \{ mountHome, pendingFields \} from '\/home-button\.js';/);
  assert.match(NEW, /if \(e\.key === 'Escape' && !e\.defaultPrevented && !document\.querySelector\('dialog\[open\]'\)\) way\.home\(\);/);
  assert.doesNotMatch(NEW, /location\.href = '\/'/, 'no way home that skips the save');
  assert.match(read('../app.mjs'), /"home-button"/, 'the module is served');
});

test('the page: one way home, no second one (clutter check)', () => {
  assert.deepEqual(NEW.match(/<a\b[^>]*>/g), [NEW.match(/<a id="home"[^>]*>/)[0]], 'the Home link is the only link in agent design');
  assert.doesNotMatch(NEW, /\b(back|cancel)\b[^<]*<\/(a|button)>/i, 'no Back or Cancel control');
  // The scripts agent design loads never go home on their own: only mountHome's go() does, after /leave.
  for (const f of ['./left-side.js', './creation-screen.js', './file-intake.js']) {
    const src = read(f);
    assert.doesNotMatch(src, /location\.(href|assign|replace)|history\.back|createElement\('a'\)/, `${f} has no way home`);
  }
  assert.equal(NEW.match(/location\.href = /g).length, 1, 'one place leaves the page: mountHome\'s go');
});

test('a draft always opens in agent design; a created agent on its own page; a demo row keeps its page', () => {
  assert.equal(isDraft({ isDraft: true }), true);
  assert.equal(isDraft({ isDraft: false, draft: { status: 'draft' } }), false, 'the server flag wins');
  assert.equal(isDraft({ draft: { status: 'draft' } }), true);
  assert.equal(isDraft({ draft: { status: 'saved' } }), false);
  assert.equal(isDraft(null), false);
  assert.equal(openHref({ id: 'a 1', isDraft: true }), '/new?agent=a%201');
  assert.equal(openHref({ id: 'a1', isDraft: false }), '/agents/a1');
  assert.equal(openHref({ id: 'home-01', isDraft: true }, '10'), '/agents/home-01?demo=10');
  assert.equal(editHref('x'), designHref('x'));
});

test('every way in: Home rows (search only hides them) and the agent page itself send a draft to agent design', () => {
  assert.match(HOME, /const pageOf = a => openHref\(a, demo\);/);
  assert.match(HOME, /row\.href = pageOf\(a\);/);
  assert.match(PAGE, /if \(a && demo == null && isDraft\(a\)\) location\.replace\(designHref\(a\.id\)\);/);
  assert.match(PAGE, /else if \(a\) \{ face\(a\);/, 'a draft never shows its view or chat first');
});

test('a reopened draft shows its saved Sketcher chat, with the same renderer as live', () => {
  const start = LEFT.slice(LEFT.indexOf('function start(a, still)'), LEFT.indexOf('/* ---- the handle'));
  assert.match(start, /log\.replaceChildren\(\); for \(const m of a\.chat \|\| \[\]\) \{ const you = m\.who === 'you'; line\(you \? 'you' : 'sketcher', m\.text, !you\); \}/);
  assert.match(NEW, /fetch\(`\/api\/agents\/\$\{encodeURIComponent\(already\)\}`\)[\s\S]*?screen\.open\(a, \{ still: true \}\)/);
});
