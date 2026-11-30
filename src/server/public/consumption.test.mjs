import { test } from 'node:test';
import assert from 'node:assert/strict';
import { formatTokens, usageView, readUsage, knownRange, mountConsumption, RANGE_KEY, DEFAULT_RANGE } from './consumption.js';
import { tabMove, mountTabs, TAB_KEY } from './settings-tabs.js';
import { tinyDoc } from './tiny-dom.test-helper.mjs';

const part = (totalTokens, extra = {}) => ({ calls: totalTokens ? 1 : 0, totalTokens, estimatedCalls: 0, ...extra });
const REPORT = {
  range: 'all',
  total: part(1500, { calls: 3, estimatedCalls: 0 }),
  bySource: { sketcher: part(1000), 'test-ground': part(300), conversations: part(200), other: part(0) },
  byAgent: [
    { agentId: 'a1', name: 'Mira', ...part(1200), bySource: { sketcher: part(1000), 'test-ground': part(200) } },
    { agentId: 'a2', name: null, ...part(300), bySource: { conversations: part(300) } },
    { agentId: 'a3', name: 'Quiet', ...part(0), bySource: {} },
  ],
};

const memory = (init = {}) => { const m = { ...init }; return { m, getItem: k => m[k] ?? null, setItem: (k, v) => { m[k] = String(v); } }; };
const tick = () => new Promise(r => setImmediate(r));

/* ---------- pure parts ---------- */

test('formatTokens: grouped, ≈ when estimated, junk reads as 0', () => {
  assert.equal(formatTokens(1234567), '1,234,567');
  assert.equal(formatTokens(12.6, true), '≈ 13');
  assert.equal(formatTokens(-4), '0');
  assert.equal(formatTokens(NaN), '0');
  assert.equal(formatTokens(undefined), '0');
});

test('usageView: total, three sources in order, agents with a source line', () => {
  const v = usageView(REPORT);
  assert.deepEqual(v.total, { tokens: 1500, approx: false });
  assert.deepEqual(v.sources.map(s => [s.key, s.label, s.tokens]), [
    ['sketcher', 'Sketcher', 1000], ['test-ground', 'Test ground', 300], ['conversations', 'Conversations', 200]]);
  assert.equal(v.agents.length, 2, 'zero-token agent left out');
  assert.equal(v.agents[0].line, 'Sketcher 1,000 · Test ground 200', 'only nonzero sources');
  assert.equal(v.agents[1].name, 'A deleted agent');
  assert.equal(v.agents[1].line, 'Conversations 300');
  assert.equal(v.approx, false);
  assert.equal(v.empty, false);
});

test('usageView: missing parts read as zero; empty when nothing was used', () => {
  const v = usageView({ total: {} });
  assert.deepEqual(v.total, { tokens: 0, approx: false });
  assert.ok(v.sources.every(s => s.tokens === 0));
  assert.deepEqual(v.agents, []);
  assert.equal(v.empty, true);
  assert.equal(usageView(null).empty, true);
});

test('usageView: estimated calls mark the figure ≈', () => {
  const v = usageView({ total: part(40, { estimatedCalls: 1 }), bySource: { conversations: part(40, { estimatedCalls: 1 }) },
    byAgent: [{ agentId: 'x', name: 'X', ...part(40, { estimatedCalls: 1 }), bySource: { conversations: part(40, { estimatedCalls: 1 }) } }] });
  assert.equal(v.approx, true);
  assert.equal(v.sources[2].approx, true);
  assert.equal(v.agents[0].line, 'Conversations ≈ 40');
});

test('readUsage: asks with the range; null when not ok, thrown or malformed', async () => {
  let url;
  assert.deepEqual(await readUsage(async u => { url = u; return { ok: true, json: async () => REPORT }; }, '7d'), REPORT);
  assert.equal(url, '/api/usage?range=7d');
  assert.equal(await readUsage(async () => ({ ok: false, json: async () => REPORT }), 'all'), null);
  assert.equal(await readUsage(async () => { throw new Error('down'); }, 'all'), null);
  assert.equal(await readUsage(async () => ({ ok: true, json: async () => ({ nope: 1 }) }), 'all'), null);
});

test('knownRange: only the four periods, else the default', () => {
  for (const r of ['today', '7d', '30d', 'all']) assert.equal(knownRange(r), r);
  assert.equal(knownRange('1y'), DEFAULT_RANGE);
  assert.equal(knownRange(null), DEFAULT_RANGE);
});

/* ---------- the panel ---------- */

function panel() {
  const doc = tinyDoc();
  const el = (tag, attrs = {}, ...kids) => { const e = doc.createElement(tag); for (const [k, v] of Object.entries(attrs)) { if (k === 'hidden') e.hidden = v; else e.setAttribute(k, v); } e.append(...kids); return e; };
  const root = el('section', { id: 'panel-consumption' },
    el('div', { class: 'periods' }, ...['today', '7d', '30d', 'all'].map(r => el('button', { 'data-range': r, 'aria-pressed': 'false' }, r))),
    el('div', { id: 'usage', 'aria-busy': 'true' },
      el('p', { class: 'total' }, el('span', { id: 'total-num' }, '')),
      el('ul', { class: 'sources' }, ...['sketcher', 'test-ground', 'conversations'].map(s => el('li', {}, el('span', { 'data-source': s }, '')))),
      el('div', { id: 'agents-part' }, el('ul', { class: 'agents' }), el('p', { id: 'no-agents', hidden: true }, 'No agent has used any yet.')),
      el('p', { id: 'estimate-note', hidden: true }, 'estimated')),
    el('p', { id: 'usage-failed', hidden: true }, 'Couldn’t read the usage.', el('button', {}, 'Try again')));
  // tinyDoc stores class via setAttribute; mirror it to classes for selectors
  for (const e of [root, ...root.all]) if (e.attrs?.class) { e.className = e.attrs.class; delete e.attrs.class; }
  doc.body.append(root);
  return { doc, root, q: s => root.querySelector(s) };
}

test('panel: renders the figures and the agent list', async () => {
  const { doc, root, q } = panel();
  const u = mountConsumption({ root, doc, fetch: async () => ({ ok: true, json: async () => REPORT }) });
  await u.load();
  assert.equal(q('#total-num').textContent, '1,500');
  assert.equal(q('[data-source="sketcher"]').textContent, '1,000');
  assert.equal(q('[data-source="test-ground"]').textContent, '300');
  assert.equal(q('[data-source="conversations"]').textContent, '200');
  const items = root.querySelectorAll('ul.agents li');
  assert.deepEqual(items.map(li => li.getAttribute('data-agent')), ['a1', 'a2']);
  assert.equal(items[0].querySelector('.name').textContent, 'Mira');
  assert.equal(items[0].querySelector('.num').textContent, '1,200');
  assert.equal(items[1].querySelector('.name').textContent, 'A deleted agent');
  assert.equal(q('ul.agents').hidden, false);
  assert.equal(q('#no-agents').hidden, true);
  assert.equal(q('#estimate-note').hidden, true);
  assert.equal(q('#usage').getAttribute('aria-busy'), null);
  assert.equal(q('[data-range="all"]').getAttribute('aria-pressed'), 'true');
});

test('panel: no agents says so; an estimate shows the note', async () => {
  const { doc, root, q } = panel();
  const u = mountConsumption({ root, doc, fetch: async () => ({ ok: true, json: async () => ({ total: part(10, { estimatedCalls: 1 }) }) }) });
  await u.load();
  assert.equal(q('#total-num').textContent, '≈ 10');
  assert.equal(q('ul.agents').hidden, true);
  assert.equal(q('#no-agents').hidden, false);
  assert.equal(q('#estimate-note').hidden, false);
});

test('panel: a period click refetches with its range and is remembered', async () => {
  const { doc, root, q } = panel();
  const urls = [], storage = memory();
  const u = mountConsumption({ root, doc, storage, fetch: async x => { urls.push(x); return { ok: true, json: async () => REPORT }; } });
  await u.load();
  q('[data-range="7d"]').click();
  await tick();
  assert.deepEqual(urls, ['/api/usage?range=all', '/api/usage?range=7d']);
  assert.equal(u.range, '7d');
  assert.equal(storage.m[RANGE_KEY], '7d');
  assert.equal(q('[data-range="7d"]').getAttribute('aria-pressed'), 'true');
  assert.equal(q('[data-range="all"]').getAttribute('aria-pressed'), 'false');
  q('[data-range="7d"]').click();
  await tick();
  assert.equal(urls.length, 2, 'same period: no refetch');
});

test('panel: starts on the stored period; an unknown one falls back', () => {
  const a = panel();
  assert.equal(mountConsumption({ root: a.root, doc: a.doc, storage: memory({ [RANGE_KEY]: '30d' }), fetch: async () => ({ ok: false }) }).range, '30d');
  const b = panel();
  assert.equal(mountConsumption({ root: b.root, doc: b.doc, storage: memory({ [RANGE_KEY]: 'x' }), fetch: async () => ({ ok: false }) }).range, DEFAULT_RANGE);
});

test('panel: only the newest answer lands', async () => {
  const { doc, root, q } = panel();
  const waiting = [];
  const fetch = u => new Promise(r => waiting.push({ u, r }));
  const reply = (w, tokens) => w.r({ ok: true, json: async () => ({ total: part(tokens) }) });
  const u = mountConsumption({ root, doc, fetch });
  const first = u.load();
  q('[data-range="today"]').click();
  reply(waiting[1], 7);
  await tick();
  reply(waiting[0], 999);
  await first;
  await tick();
  assert.equal(q('#total-num').textContent, '7');
});

test('panel: a failure says so; Try again reloads', async () => {
  const { doc, root, q } = panel();
  let ok = false, calls = 0;
  const u = mountConsumption({ root, doc, fetch: async () => { calls++; return { ok, json: async () => REPORT }; } });
  await u.load();
  assert.equal(q('#usage-failed').hidden, false);
  assert.equal(q('#usage').hidden, true);
  ok = true;
  q('#usage-failed button').click();
  await tick(); await tick();
  assert.equal(calls, 2);
  assert.equal(q('#usage-failed').hidden, true);
  assert.equal(q('#usage').hidden, false);
  assert.equal(q('#total-num').textContent, '1,500');
});

/* ---------- the tabs ---------- */

test('tabMove: arrows step without wrapping, Home/End jump, other keys ignored', () => {
  assert.equal(tabMove(0, 2, 'ArrowDown'), 1);
  assert.equal(tabMove(1, 2, 'ArrowDown'), 1);
  assert.equal(tabMove(1, 2, 'ArrowUp'), 0);
  assert.equal(tabMove(0, 2, 'ArrowUp'), 0);
  assert.equal(tabMove(1, 3, 'Home'), 0);
  assert.equal(tabMove(0, 3, 'End'), 2);
  assert.equal(tabMove(0, 2, 'ArrowRight'), null);
});

function tabs() {
  const doc = tinyDoc();
  const list = doc.createElement('div');
  list.setAttribute('role', 'tablist');
  const dot = doc.createElement('span'); dot.className = 'tab-dot'; list.append(dot);
  for (const [id, p, top] of [['tab-sketcher', 'panel-sketcher', 0], ['tab-consumption', 'panel-consumption', 36]]) {
    const t = doc.createElement('button');
    t.setAttribute('role', 'tab'); t.id = id; t.setAttribute('aria-controls', p); t.offsetTop = top;
    list.append(t);
    const s = doc.createElement('section'); s.id = p; doc.body.append(s);
  }
  doc.body.append(list);
  return { doc, list, dot, el: id => doc.getElementById(id) };
}

test('tabs: first tab by default; arrows move focus, selection and panel; dot follows', () => {
  const { doc, list, dot, el } = tabs();
  const shown = [], storage = memory();
  const t = mountTabs({ list, storage, onShow: id => shown.push(id) });
  assert.equal(t.current, 'tab-sketcher');
  assert.equal(el('tab-sketcher').getAttribute('aria-selected'), 'true');
  assert.equal(el('tab-consumption').getAttribute('tabindex'), '-1');
  assert.equal(el('panel-consumption').hidden, true);
  assert.equal(storage.m[TAB_KEY], undefined, 'the start is not stored');
  assert.ok(dot.classList.contains('ready'));

  const e = list.dispatch('keydown', { key: 'ArrowDown' });
  assert.ok(e.defaultPrevented);
  assert.equal(t.current, 'tab-consumption');
  assert.equal(doc.activeElement, el('tab-consumption'));
  assert.equal(el('tab-consumption').getAttribute('tabindex'), '0');
  assert.equal(el('tab-sketcher').getAttribute('tabindex'), '-1');
  assert.equal(el('panel-consumption').hidden, false);
  assert.equal(el('panel-sketcher').hidden, true);
  assert.equal(dot.style.transform, 'translateY(36px)');
  assert.equal(storage.m[TAB_KEY], 'tab-consumption');

  assert.equal(list.dispatch('keydown', { key: 'a' }).defaultPrevented, undefined, 'other keys pass');
  el('tab-sketcher').click();
  assert.equal(t.current, 'tab-sketcher');
  assert.deepEqual(shown, ['tab-sketcher', 'tab-consumption', 'tab-sketcher']);
});

test('tabs: reopens on the stored tab; unknown id falls back to the first', () => {
  const a = tabs();
  const shown = [];
  assert.equal(mountTabs({ list: a.list, storage: memory({ [TAB_KEY]: 'tab-consumption' }), onShow: id => shown.push(id) }).current, 'tab-consumption');
  assert.deepEqual(shown, ['tab-consumption']);
  assert.equal(a.el('panel-sketcher').hidden, true);
  const b = tabs();
  assert.equal(mountTabs({ list: b.list, storage: memory({ [TAB_KEY]: 'tab-gone' }) }).current, 'tab-sketcher');
});
