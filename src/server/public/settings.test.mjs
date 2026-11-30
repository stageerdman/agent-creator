import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { wakeNext, zoneCut, blinkDue, WAKE, SLEEP } from './settings-corner.js';
import { statusView, toolRows, localCopy, readInstructions, createSaver, URL_INSTRUCTIONS, LOCAL_KEY } from './settings.js';

const dir = new URL('./', import.meta.url);
const read = f => readFileSync(new URL(f, dir), 'utf8');
const PAGE = read('settings.html'), HOME = read('agent-home.html');

/* ---------- the top bar ---------- */

const rect = { left: 1000, top: 12, width: 40, height: 40 };   // centre (1020, 32)

test('corner: wakes inside WAKE, sleeps only past SLEEP', () => {
  assert.equal(wakeNext(false, { x: 1020 - WAKE + 1, y: 32 }, rect, 200), true);
  assert.equal(wakeNext(false, { x: 1020 - WAKE - 10, y: 32 }, rect, 200), false);
  assert.equal(wakeNext(true, { x: 1020 - SLEEP + 1, y: 32 }, rect, 200), true, 'hysteresis keeps it awake');
  assert.equal(wakeNext(true, { x: 1020 - SLEEP - 1, y: 32 }, rect, 200), false);
});

test('corner: nothing below the cut wakes it (search and Plus stay quiet)', () => {
  assert.equal(zoneCut(96), 88);
  assert.equal(zoneCut(40), 64);
  assert.equal(wakeNext(false, { x: 1020, y: 70 }, rect, 64), false);
  assert.equal(wakeNext(true, { x: 1020, y: 64 }, rect, 64), false);
});

test('corner: first blink once ever, never after Settings was opened', () => {
  const s = m => ({ get: k => m[k] ?? null });
  assert.equal(blinkDue(s({})), true);
  assert.equal(blinkDue(s({ 'settings.blinked': '1' })), false);
  assert.equal(blinkDue(s({ 'settings.opened': '1' })), false);
});

test('top bar: only Home has it, and it holds only Settings', () => {
  const bar = HOME.match(/<header class="topbar">([\s\S]*?)<\/header>/);
  assert.ok(bar, 'Home has the top bar');
  assert.equal((bar[1].match(/<(a|button)\b/g) || []).length, 1, 'one element in the bar');
  assert.match(bar[1], /<a id="settings" href="\/settings" aria-label="Settings"/);
  assert.ok(HOME.indexOf('id="settings"') > HOME.indexOf('id="plus"') || !HOME.includes('id="plus"'), 'after Plus in DOM order');
  assert.match(HOME, /mountCorner\(/);
  for (const f of readdirSync(dir).filter(n => n.endsWith('.html') && n !== 'agent-home.html')) {
    const html = read(f);
    assert.doesNotMatch(html, /class="topbar"/, f);
    assert.doesNotMatch(html, /id="settings"/, f);
    assert.doesNotMatch(html, /href="\/settings"/, f);
  }
});

/* ---------- the page ---------- */

test('page: vertical tabs, Sketcher selected, its panel with the Instructions field', () => {
  assert.match(PAGE, /<title>Settings · Agent Creator<\/title>/);
  assert.ok(PAGE.indexOf('/app-background.css') < PAGE.indexOf('<style>'), 'background first');
  assert.match(PAGE, /<h1 class="vh">Settings<\/h1>/);
  assert.match(PAGE, /<nav aria-label="Settings sections">\s*<div role="tablist" aria-orientation="vertical">/);
  assert.match(PAGE, /<button role="tab" id="tab-sketcher"[^>]*aria-selected="true"[^>]*aria-controls="panel-sketcher"/);
  assert.match(PAGE, /<section role="tabpanel" id="panel-sketcher" aria-labelledby="tab-sketcher">/);
  assert.match(PAGE, /<label for="instructions">Instructions<\/label>/);
  assert.match(PAGE, /<p id="status" role="status" aria-live="polite">/);
  assert.match(PAGE, /<span class="warn" role="alert">/);
  assert.match(PAGE, /<textarea id="instructions" aria-describedby="help status"[^>]*readonly aria-busy="true"/);
  assert.match(PAGE, /<button id="original" type="button" class="quiet-btn" hidden>Use the original<\/button>/);
  assert.match(PAGE, /<a id="home" href="\/"/);
  assert.doesNotMatch(PAGE, />Save</, 'no Save button');
});

test('page: Consumption tab, its hidden panel, the period switch and the figures', () => {
  assert.match(PAGE, /<button role="tab" id="tab-consumption"[^>]*aria-selected="false"[^>]*aria-controls="panel-consumption"[^>]*tabindex="-1">Consumption<\/button>/);
  assert.match(PAGE, /<section role="tabpanel" id="panel-consumption" aria-labelledby="tab-consumption" hidden>/);
  assert.ok(PAGE.indexOf('id="tab-sketcher"') < PAGE.indexOf('id="tab-consumption"'), 'after Sketcher');
  for (const r of ['today', '7d', '30d', 'all']) assert.match(PAGE, new RegExp(`data-range="${r}"[^>]*aria-pressed`));
  for (const s of ['sketcher', 'test-ground', 'conversations']) assert.match(PAGE, new RegExp(`data-source="${s}"`));
  assert.doesNotMatch(PAGE, /data-source="other"/, 'the bare test route is not a figure of its own');
  for (const id of ['usage', 'total-num', 'no-agents', 'estimate-note', 'usage-failed']) assert.match(PAGE, new RegExp(`id="${id}"`));
  assert.match(PAGE, /<span class="tab-dot" aria-hidden="true"><\/span>/);
  assert.match(PAGE, /from '\/settings-tabs\.js'/);
  assert.match(PAGE, /from '\/consumption\.js'/);
  assert.match(PAGE, /mountTabs\(\{/);
  assert.match(PAGE, /mountConsumption\(\{/);
});

test('page: wiring (save, leave, keys)', () => {
  assert.match(PAGE, /from '\/settings\.js'/);
  assert.match(PAGE, /mountHome\(\{[\s\S]*flush: \(\) => saver\.flush\(\)/);
  assert.match(PAGE, /sessionStorage\.setItem\('settings\.return', '1'\)/);
  assert.match(PAGE, /localStorage\.setItem\('settings\.opened', '1'\)/);
  assert.match(PAGE, /e\.key === 'Escape' && !e\.isComposing && !e\.defaultPrevented/);
  assert.match(PAGE, /e\.key\.toLowerCase\(\) === 's'\) \{ e\.preventDefault\(\); saver\.flush\(\)/);
  assert.match(PAGE, /addEventListener\('input'/);
  assert.match(PAGE, /addEventListener\('blur'/);
  assert.match(PAGE, /addEventListener\('pagehide', \(\) => saver\.pagehide\(\)\)/);
  assert.doesNotMatch(PAGE, /\/leave/, 'no Settings leave call');
  assert.doesNotMatch(PAGE, /Meta\+Comma|key === ','/, 'no ⌘, of its own');
});

test('page: the tools list is a still fact sheet', () => {
  const ul = PAGE.match(/<ul class="tools"[^>]*>([\s\S]*?)<\/ul>/);
  assert.ok(ul);
  assert.match(ul[0], /\binert\b/);
  assert.doesNotMatch(ul[1], /<(a|button|input|textarea|select)\b|tabindex|contenteditable|role=/);
  assert.match(PAGE, /ul\.tools \{[^}]*cursor: default/);
  assert.doesNotMatch(PAGE, /ul\.tools li::before|ul\.tools[^{]*:hover/, 'no dots, no hover');
});

/* ---------- pure parts ---------- */

test('statusView: lit when saved, dim while typing (word kept, hidden), warm on failure', () => {
  assert.deepEqual(statusView('saved'), { dot: 'lit', word: 'Saved', warm: false, action: null });
  assert.equal(statusView('typing').dot, 'dim');
  assert.equal(statusView('typing').word, null);
  assert.equal(statusView('failed').dot, null);
  assert.equal(statusView('failed').warm, true);
  assert.equal(statusView('failed').action, 'Try again');
  assert.equal(statusView('original').action, 'Undo');
  assert.match(statusView('empty').word, /aren’t saved/);
});

test('toolRows: keeps order, falls back to the key, drops junk', () => {
  assert.deepEqual(toolRows([{ key: 'name', name: 'Name', description: ' Gives it a name. ' }, { key: 'x' }, null, { name: 'no key' }]),
    [{ key: 'name', name: 'Name', line: 'Gives it a name.' }, { key: 'x', name: 'x', line: '' }]);
  assert.deepEqual(toolRows(undefined), []);
});

test('readInstructions: the text, or null when it fails', async () => {
  assert.deepEqual(await readInstructions(async () => ({ ok: true, json: async () => ({ text: 'hi', isDefault: true }) })), { text: 'hi', isDefault: true });
  assert.equal(await readInstructions(async () => ({ ok: false })), null);
  assert.equal(await readInstructions(async () => { throw new Error('down'); }), null);
});

/* ---------- the saver, with a fake server and hand-run timers ---------- */

function rig({ status = 200, hang = false } = {}) {
  const calls = [], states = [], timers = new Map();
  let id = 0, server = 'old';
  const fetch = async (url, opts = {}) => {
    calls.push({ url, method: opts.method || 'GET', body: opts.body && JSON.parse(opts.body) });
    if (hang) return new Promise(() => {});
    if (status !== 200) return { ok: false, json: async () => ({}) };
    if (opts.method === 'DELETE') server = 'BUILT-IN';
    else if (opts.method === 'PUT') server = JSON.parse(opts.body).text;
    return { ok: true, json: async () => ({ text: server, isDefault: server === 'BUILT-IN' }) };
  };
  const mem = new Map();
  const storage = { getItem: k => mem.get(k) ?? null, setItem: (k, v) => mem.set(k, v), removeItem: k => mem.delete(k) };
  const saver = createSaver({
    fetch, local: localCopy(storage), onState: s => states.push(s),
    timer: (fn, ms) => { timers.set(++id, { fn, ms }); return id; }, clear: t => timers.delete(t),
  });
  const fire = ms => { for (const [k, t] of [...timers]) if (t.ms === ms) { timers.delete(k); t.fn(); } };
  saver.loaded('old');
  return { saver, calls, states, timers, fire, mem, puts: () => calls.filter(c => c.method === 'PUT') };
}
const tick = () => new Promise(r => setTimeout(r, 0));

test('saver: typing waits 800 ms, then one PUT; the local copy goes once saved', async () => {
  const r = rig();
  r.saver.edit('ne'); r.saver.edit('new');
  assert.equal(r.mem.get(LOCAL_KEY), 'new');
  assert.equal(r.puts().length, 0);
  r.fire(800); await tick(); await tick();
  assert.deepEqual(r.puts().map(c => c.body.text), ['new']);
  assert.equal(r.puts()[0].url, URL_INSTRUCTIONS);
  assert.equal(r.states.at(-1), 'saved');
  assert.equal(r.mem.has(LOCAL_KEY), false);
});

test('saver: empty never saves', async () => {
  const r = rig();
  r.saver.edit('   ');
  assert.equal(r.states.at(-1), 'empty');
  r.fire(800); await r.saver.blur(); await r.saver.flush();
  assert.equal(r.puts().length, 0);
});

test('saver: one request at a time, then exactly one more with the newest text', async () => {
  const r = rig();
  r.saver.edit('a');
  const first = r.saver.save();
  r.saver.edit('ab'); r.saver.save(); r.saver.edit('abc'); r.saver.save();
  await first; await tick(); await tick(); await tick();
  assert.deepEqual(r.puts().map(c => c.body.text), ['a', 'abc']);
});

test('saver: unchanged text is not sent; blur saves at once when changed', async () => {
  const r = rig();
  await r.saver.blur();
  assert.equal(r.puts().length, 0);
  r.saver.edit('x');
  await r.saver.blur();
  assert.equal(r.puts().length, 1);
});

test('saver: a failed save says so and keeps the local copy; flush never rejects', async () => {
  const r = rig({ status: 500 });
  r.saver.edit('mine');
  assert.equal(await r.saver.flush(), false);
  assert.equal(r.states.at(-1), 'failed');
  assert.equal(r.mem.get(LOCAL_KEY), 'mine');
});

test('saver: a hanging save gives up after LEAVE_WAIT on leave, and nothing saves before loading', async () => {
  const r = rig({ hang: true });
  r.saver.edit('mine');
  const p = r.saver.flush();
  r.fire(1500);
  assert.equal(await p, false);

  const s = createSaver({ fetch: async () => assert.fail('no PUT before load'), local: localCopy({ getItem() {}, setItem() {}, removeItem() {} }) });
  s.edit('x'); assert.equal(await s.save(), true);
});

test('saver: "Saving…" only for a save slower than 300 ms', async () => {
  const r = rig({ hang: true });
  r.saver.edit('slow'); r.saver.save();
  assert.equal(r.states.includes('saving'), false);
  r.fire(300);
  assert.equal(r.states.at(-1), 'saving');
});

test('saver: Use the original is a DELETE and reports isDefault', async () => {
  const r = rig();
  const seen = [];
  const s = createSaver({ fetch: async (u, o) => (seen.push(o?.method), { ok: true, json: async () => ({ text: 'BUILT-IN', isDefault: true }) }), local: localCopy({ getItem() {}, setItem() {}, removeItem() {} }) });
  s.loaded('mine');
  assert.equal(await s.original(), 'BUILT-IN');
  assert.deepEqual(seen, ['DELETE']);
  assert.equal(s.saved, 'BUILT-IN');
  assert.equal(r.puts().length, 0);
});

test('saver: pagehide sends the last text with keepalive, only when changed', () => {
  const sent = [];
  const s = createSaver({ fetch: async (u, o) => { sent.push(o); return { ok: true, json: async () => ({ text: 'x' }) }; }, local: localCopy({ getItem() {}, setItem() {}, removeItem() {} }) });
  s.loaded('old'); s.pagehide();
  assert.equal(sent.length, 0);
  s.edit('new'); s.pagehide();
  assert.equal(sent.length, 1);
  assert.equal(sent[0].keepalive, true);
  assert.deepEqual(JSON.parse(sent[0].body), { text: 'new' });
});
