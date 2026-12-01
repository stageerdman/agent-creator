// The capability map on screen: updates/2026-11-30 CAPABILITY-ON-SCREEN.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { capabilityView, streamCapabilities, mountCapabilities, capabilityKeeper, applyLevels, ownLevel } from './capability-view.js';

test('1.5 applyLevels: a moved line goes to the end of its new row, marked yours; gone from the map it stays; own level changes nothing', () => {
  const map = { good: [{ text: 'VAT', from: ['vat.md'] }, { text: 'Tax', from: [] }], medium: [{ text: 'Payroll', from: [] }], notTrained: [] };
  const out = applyLevels(map, { VAT: 'medium' });
  assert.deepEqual(out.good.map(i => i.text), ['Tax']);
  assert.deepEqual(out.medium, [{ text: 'Payroll', from: [] }, { text: 'VAT', from: ['vat.md'], yours: true }]);
  assert.deepEqual(applyLevels({ good: [], medium: [], notTrained: [] }, { VAT: 'notTrained' }).notTrained, [{ text: 'VAT', from: [], yours: true }], 'hand edits win over a rebuilt map');
  assert.deepEqual(applyLevels(map, { Tax: 'good', Bad: 'nonsense' }), { good: map.good, medium: map.medium, notTrained: [] });
  assert.deepEqual(applyLevels(null, {}), { good: [], medium: [], notTrained: [] });
  assert.equal(ownLevel(map, 'Payroll'), 'medium'); assert.equal(ownLevel(map, 'x'), null);
  assert.equal(capabilityView(out, 'Mira').rows[1].lines[1].yours, true);
});

const map = {
  good: [{ text: 'Dutch VAT for freelancers', from: ['kb/vat.md', 'notes/vat.md', 'kb/vat.md'] }],
  medium: [{ text: 'Invoicing in euros', from: [] }],
  notTrained: [],
  sources: ['kb/vat.md'], builtAt: '2026-11-30T10:00:00Z',
};

test('capabilityView: three rows in order, lines without source notes or row hints, empty rows say so', () => {
  const v = capabilityView(map, 'Clara');
  assert.equal(v.building, '');
  assert.deepEqual(v.rows.map(r => r.label), ['Good at', 'Medium', 'Not trained for']);
  assert.deepEqual(v.rows.map(r => r.hint), [undefined, undefined, undefined]);
  assert.deepEqual(v.rows[0].lines, [{ text: 'Dutch VAT for freelancers' }]);
  assert.deepEqual(v.rows[1].lines, [{ text: 'Invoicing in euros' }]);
  assert.equal(v.rows[2].none, 'Nothing missing that we know of.');
});

test('capabilityView: no map yet is three empty rows; building names the agent', () => {
  const v = capabilityView(null, 'Clara', true);
  assert.equal(v.building, 'Mapping what Clara will be good at…');
  assert.deepEqual(v.rows.map(r => r.none), ['Nothing here yet.', 'Nothing here yet.', 'Nothing missing that we know of.']);
});

const sse = s => new Response(s, { status: 200 });

test('streamCapabilities: deltas, then the map; error and bad status throw', async () => {
  const out = await streamCapabilities({ base: '/api/agents/x',
    fetch: async () => sse(`event: delta\ndata: {"text":"Hm"}\n\nevent: done\ndata: ${JSON.stringify({ say: 'ok', map })}\n\n`) });
  assert.deepEqual(out, map);
  await assert.rejects(streamCapabilities({ base: '', fetch: async () => sse('event: error\ndata: {"kind":"bad-input"}\n\n') }), /bad-input/);
  await assert.rejects(streamCapabilities({ base: '', fetch: async () => new Response('', { status: 404 }) }), /404/);
});

/* Just enough DOM for the part. */
const tinyDoc = () => {
  const node = tag => ({ tagName: tag, className: '', children: [], _text: '',
    get textContent() { return [this._text, ...this.children.map(c => c.textContent)].filter(Boolean).join(' '); },
    set textContent(v) { this._text = String(v); this.children = []; },
    append(...c) { this.children.push(...c); }, replaceChildren(...c) { this._text = ''; this.children = c; } });
  return { createElement: node, host: node('div') };
};

const routes = (got, build) => async (url, opts) => {
  if (url.endsWith('/capabilities/build') && opts && opts.method === 'POST') return build();
  if (url.endsWith('/capabilities')) return new Response(JSON.stringify(got), { status: 200 });
  return new Response('null', { status: 404 });
};

test('mountCapabilities: a fresh map draws and builds nothing', async () => {
  const doc = tinyDoc(); let built = 0;
  await mountCapabilities({ doc, host: doc.host, base: '/b', name: 'Clara', fetch: routes({ map, stale: false }, () => { built++; }) });
  assert.equal(built, 0);
  assert.match(doc.host.textContent, /Dutch VAT for freelancers/);
  assert.doesNotMatch(doc.host.textContent, /from vat\.md|in the material/, 'one-card-build §5: no source notes, no row hints');
});

test('mountCapabilities: stale builds and draws the new map; a failed build keeps the old one', async () => {
  const doc = tinyDoc(), seen = [];
  const fresh = { ...map, notTrained: [{ text: 'US payroll', from: [] }] };
  const host = { replaceChildren: (...c) => { seen.push(c.map(n => n.textContent).join(' ')); doc.host.replaceChildren(...c); } };
  await mountCapabilities({ doc, host, base: '/b', name: 'Clara',
    fetch: routes({ map: null, stale: true }, () => sse(`event: done\ndata: ${JSON.stringify({ map: fresh })}\n\n`)) });
  assert.match(seen[0], /Mapping what Clara will be good at…/);
  assert.match(doc.host.textContent, /US payroll/);
  assert.doesNotMatch(doc.host.textContent, /Mapping/);

  const d2 = tinyDoc();
  await mountCapabilities({ doc: d2, host: d2.host, base: '/b', name: 'Clara',
    fetch: routes({ map, stale: true }, () => sse('event: error\ndata: {"kind":"bad-output"}\n\n')) });
  assert.match(d2.host.textContent, /Dutch VAT/);
  assert.doesNotMatch(d2.host.textContent, /Mapping/);
});

test('capabilityKeeper: a burst of refreshes reads once; a switch drops the old agent\'s answer', async () => {
  const timers = new Map(); let n = 0;
  const later = (fn) => { timers.set(++n, fn); return n; }, clear = h => timers.delete(h);
  const reads = [], heard = [];
  const fetch = async url => { reads.push(url); return new Response(JSON.stringify({ map: { good: [{ text: url, from: [] }] }, stale: false })); };
  const keeper = capabilityKeeper({ fetch, later, clear, onMap: (m, b) => heard.push([m && m.good[0].text, b]) });
  keeper.touch('/a'); keeper.touch('/a'); keeper.touch('/a');
  assert.equal(timers.size, 1, 'one timer for the burst');
  const [first] = timers.values(); timers.clear(); first();
  await new Promise(r => setTimeout(r, 0));
  assert.deepEqual(reads, ['/a/capabilities']);
  assert.deepEqual(heard, [['/a/capabilities', false]]);

  keeper.touch('/a'); const [stale] = timers.values(); timers.clear();
  stale(); keeper.touch('/b');   // the user moved to another agent while /a was being read
  await new Promise(r => setTimeout(r, 0));
  assert.equal(heard.length, 1, 'the old agent\'s map is never drawn for the new one');
});

test('mountCapabilities: demo or an unreadable map draws the empty rows and builds nothing', async () => {
  const doc = tinyDoc(); let built = 0;
  await mountCapabilities({ doc, host: doc.host, base: '/b', name: 'Clara', demo: true, fetch: routes({ map: null, stale: true }, () => { built++; }) });
  assert.equal(built, 0);
  assert.match(doc.host.textContent, /Nothing here yet\./);
});
