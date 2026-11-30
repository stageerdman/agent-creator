/* consumption.js: the Consumption tab of Settings. Total tokens, the three sources (Sketcher, Test ground,
   Conversations) and a per-agent list, over one period. Reads GET /api/usage?range=… (shape in
   updates/2026-11-30 TOKEN-USAGE - OPEN/update v1.md). Pure parts plus mountConsumption (tested in
   consumption.test.mjs); the markup lives in settings.html. */

export const URL_USAGE = '/api/usage';
export const RANGES = [
  { key: 'today', label: 'Today' },
  { key: '7d', label: '7 days' },
  { key: '30d', label: '30 days' },
  { key: 'all', label: 'All' },
];
export const SOURCES = [
  { key: 'sketcher', label: 'Sketcher' },
  { key: 'test-ground', label: 'Test ground' },
  { key: 'conversations', label: 'Conversations' },
];
export const DEFAULT_RANGE = 'all';
export const RANGE_KEY = 'settings.usage.range';

const grouped = new Intl.NumberFormat('en-US');
const count = v => (Number.isFinite(v) && v > 0 ? Math.round(v) : 0);

/* 1234567 → "1,234,567"; "≈ " in front when part of it was estimated. */
export const formatTokens = (n, approx = false) => (approx ? '≈ ' : '') + grouped.format(count(n));

const figure = part => ({ tokens: count(part?.totalTokens), approx: count(part?.estimatedCalls) > 0 });

/* The report → what the panel shows. Missing parts read as zero, so a thin answer never breaks it. */
export function usageView(report) {
  const total = figure(report?.total);
  const sources = SOURCES.map(s => ({ ...s, ...figure(report?.bySource?.[s.key]) }));
  const agents = (Array.isArray(report?.byAgent) ? report.byAgent : [])
    .filter(a => a && a.agentId && count(a.totalTokens) > 0)
    .map(a => ({
      id: String(a.agentId),
      name: typeof a.name === 'string' && a.name.trim() ? a.name.trim() : 'A deleted agent',
      ...figure(a),
      line: SOURCES.map(s => ({ s, f: figure(a.bySource?.[s.key]) }))
        .filter(x => x.f.tokens > 0)
        .map(x => `${x.s.label} ${formatTokens(x.f.tokens, x.f.approx)}`)
        .join(' · '),
    }));
  return { total, sources, agents, approx: total.approx, empty: count(report?.total?.calls) === 0 && total.tokens === 0 };
}

/* GET → the report, or null when it can't be read. */
export async function readUsage(fetch, range) {
  try {
    const r = await fetch(`${URL_USAGE}?range=${encodeURIComponent(range)}`);
    if (!r.ok) return null;
    const b = await r.json();
    return b && typeof b === 'object' && b.total ? b : null;
  } catch { return null; }
}

export const knownRange = r => (RANGES.some(x => x.key === r) ? r : DEFAULT_RANGE);

/* Wires the panel: the period switch, the figures, the agent list, Try again.
   Only the newest answer is shown, so a fast click through the periods never lands on an old one. */
export function mountConsumption({ root, fetch, doc = root.ownerDocument, storage = null }) {
  const $ = s => root.querySelector(s);
  const periods = [...root.querySelectorAll('[data-range]')];
  const area = $('#usage'), failed = $('#usage-failed'), totalNum = $('#total-num');
  const list = $('ul.agents'), noAgents = $('#no-agents'), note = $('#estimate-note');
  let range = knownRange((() => { try { return storage?.getItem(RANGE_KEY); } catch { return null; } })());
  let asked = 0;

  function mark() {
    for (const b of periods) b.setAttribute('aria-pressed', String(b.getAttribute('data-range') === range));
  }

  function render(view) {
    totalNum.textContent = formatTokens(view.total.tokens, view.total.approx);
    for (const s of view.sources) {
      const el = root.querySelector(`[data-source="${s.key}"]`);
      if (el) el.textContent = formatTokens(s.tokens, s.approx);
    }
    list.replaceChildren(...view.agents.map(a => {
      const li = doc.createElement('li');
      li.setAttribute('data-agent', a.id);
      const name = doc.createElement('span'); name.className = 'name'; name.textContent = a.name;
      const num = doc.createElement('span'); num.className = 'num'; num.textContent = formatTokens(a.tokens, a.approx);
      const line = doc.createElement('span'); line.className = 'line'; line.textContent = a.line;
      li.append(name, num, line);
      return li;
    }));
    list.hidden = view.agents.length === 0;
    noAgents.hidden = view.agents.length > 0;
    note.hidden = !view.approx;
  }

  async function load() {
    const mine = ++asked;
    area.setAttribute('aria-busy', 'true');
    const report = await readUsage(fetch, range);
    if (mine !== asked) return;
    area.removeAttribute('aria-busy');
    failed.hidden = !!report;
    area.hidden = !report;
    if (report) render(usageView(report));
  }

  for (const b of periods) {
    b.addEventListener('click', () => {
      const next = knownRange(b.getAttribute('data-range'));
      if (next === range) return;
      range = next; mark();
      try { storage?.setItem(RANGE_KEY, range); } catch { /* private mode */ }
      load();
    });
  }
  failed.querySelector('button')?.addEventListener('click', load);
  mark();

  return { load, get range() { return range; } };
}
