/* capability-view.js: what an agent will be good at, medium at and not trained for (P12), from
 * GET /api/agents/:id/capabilities; when the map is stale it starts the build and redraws.
 * Drawn on the Profile and under the Create card. Plain: no colour, no motion. Each line names
 * the files it rests on. Roadmap: updates/2026-11-30 CAPABILITY-ON-SCREEN. */
import { postStream } from './post-stream.js';
import { openLevelMenu } from './level-menu.js';

/* The hints speak about the material, never about the person. */
const LEVELS = [
  { key: 'good', label: 'Good at', hint: 'plenty in the material', none: 'Nothing here yet.' },
  { key: 'medium', label: 'Medium', hint: 'some in the material', none: 'Nothing here yet.' },
  { key: 'notTrained', label: 'Not trained for', hint: 'not in the material yet', none: 'Nothing missing that we know of.' },
];

const fileName = path => String(path || '').split('/').pop();
const fromLine = from => { const names = [...new Set((from || []).map(fileName).filter(Boolean))]; return names.length ? 'from ' + names.join(', ') : ''; };
const lineOf = item => ({ text: String((item && item.text) || ''), from: fromLine(item && item.from), ...(item && item.yours ? { yours: true } : {}) });
export const LEVEL_KEYS = LEVELS.map(l => l.key);
export const LEVEL_LABELS = Object.fromEntries(LEVELS.map(l => [l.key, l.label]));

/* 1.5. Their own moves, over any map (pure). overrides: { "<line text>": "good"|"medium"|"notTrained" },
 * matched by the exact text. A moved line goes to the end of its new row, marked yours. A moved line the
 * map no longer has stays where they put it (hand edits win). An override equal to the map's own level
 * changes nothing. */
export function applyLevels(map, overrides = {}) {
  const ov = Object.fromEntries(Object.entries(overrides || {}).filter(([, k]) => LEVEL_KEYS.includes(k)));
  const out = Object.fromEntries(LEVEL_KEYS.map(k => [k, []])), found = {};
  for (const k of LEVEL_KEYS) for (const item of (map && map[k]) || []) {
    const text = String((item && item.text) || ''); if (!text) continue;
    if (ov[text] && ov[text] !== k) found[text] = item; else out[k].push(item);
  }
  for (const [text, k] of Object.entries(ov)) {
    const own = LEVEL_KEYS.some(l => ((map && map[l]) || []).some(i => i && i.text === text) && l === k);
    if (!own) out[k].push({ ...(found[text] || { text, from: [] }), yours: true });
  }
  return out;
}
/* Where the map itself puts a line (null: not in it). */
export const ownLevel = (map, text) => LEVEL_KEYS.find(k => ((map && map[k]) || []).some(i => i && i.text === text)) || null;

/* What to draw, from a map (or null). building: a build is running. */
export function capabilityView(map, name, building = false) {
  return {
    building: building ? `Mapping what ${name} will be good at…` : '',
    rows: LEVELS.map(({ key, label, hint, none }) => {
      const lines = ((map && map[key]) || []).map(lineOf).filter(l => l.text);
      return { key, label, hint, lines, none: lines.length ? '' : none };
    }),
  };
}

/* POST …/capabilities/build: delta { text }* then done { map, … }. → the map. Throws. */
export function streamCapabilities({ fetch, base }) {
  return postStream({ fetch, url: base + '/capabilities/build', label: 'capabilities',
    onEvent: (event, data) => (event === 'done' && data && data.map) ? data.map : undefined });
}

/* The view as nodes: an optional building line, then a dl of the three rows. */
export function capabilityNodes(doc, view, { chip = null } = {}) {
  const el = (tag, cls, text) => { const e = doc.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  const dl = el('dl', 'levels');
  for (const r of view.rows) {
    const row = el('div', 'row'), dd = el('dd');
    dd.append(el('p', 'hint', r.hint));
    if (r.none) dd.append(el('p', 'none', r.none));
    else {
      const ul = el('ul', 'lines');
      for (const l of r.lines) {
        // 1.5: on the Profile each line is a button that opens the level menu.
        const li = chip ? el('li') : el('li', '', l.text);
        if (chip) { const b = el('button', 'chip', l.text); b.type = 'button'; b.setAttribute('aria-haspopup', 'menu'); b.setAttribute('aria-expanded', 'false'); b.setAttribute('data-text', l.text); chip(b, r.key, l.text); li.append(b); }
        if (l.yours) li.append(el('span', 'yours', ' yours'));
        if (l.from) li.append(el('span', 'from', ' · ' + l.from));
        ul.append(li);
      }
      dd.append(ul);
    }
    row.append(el('dt', '', r.label), dd); dl.append(row);
  }
  return view.building ? [el('p', 'building', view.building), dl] : [dl];
}

/* GET → { map, stale }, or null when it can't be read. */
export async function readCapabilities({ fetch, base }) {
  try { const r = await fetch(base + '/capabilities'); return r.ok ? await r.json() : null; } catch { return null; }
}

/* Keeps one agent's map: reads it, builds when stale, tells onMap(map, building) each time it
 * changes. The server runs one build per agent, so a refresh during a build joins it. Never throws. */
export async function refreshCapabilities({ fetch, base, onMap, demo = false }) {
  const got = await readCapabilities({ fetch, base });
  const map = got ? got.map : null;
  if (demo || !got || !got.stale) { onMap(map, false); return map; }
  onMap(map, true);
  try {
    const fresh = await streamCapabilities({ fetch, base });
    onMap(fresh, false); return fresh;
  } catch (e) {
    console.error('capabilities: build failed', { base, error: e && e.message });
    onMap(map, false); return map;
  }
}

/* The build screen: DNA refreshes come in bursts (polls, allocations), so the map is refreshed once
 * they settle for `wait` ms. touch(base) on every refresh; onMap(map, building) only ever hears about
 * the agent touched last (a switch mid-build drops the old agent's answer). later/clear: the timers. */
export function capabilityKeeper({ fetch, later, clear, wait = 4000, onMap }) {
  let timer = null, current = null;
  return {
    touch(base) {
      current = base;
      if (timer != null) clear(timer);
      timer = later(() => { timer = null;
        refreshCapabilities({ fetch, base, onMap: (map, building) => { if (base === current) onMap(map, building); } });
      }, wait);
    },
  };
}

/* Fills host with the three rows, kept fresh. Resolves when any build it started has ended. */
/* levels: { store, key, name: () => string, reduced } turns each line into a chip that moves it between
 * rows (1.5), kept in store[key] as JSON (in demo pass a throwaway object). Without it: plain lines. */
export function mountCapabilities({ doc, host, fetch, base, name, demo = false, levels = null }) {
  let last = null, lastBuilding = false;
  const read = () => { try { return JSON.parse((levels && levels.store[levels.key]) || '{}') || {}; } catch { return {}; } };
  const draw = (focusText = null) => {
    const prev = focusText != null && rectOf(host, focusText);
    const map = levels ? applyLevels(last, read()) : last;
    host.replaceChildren(...capabilityNodes(doc, capabilityView(map, levels ? levels.name() : name, lastBuilding), { chip: levels ? chip : null }));
    if (focusText == null) return;
    const b = chipOf(host, focusText); if (!b) return;
    b.focus();
    if (prev && !levels.reduced && b.animate) glide(b.parentNode, prev);
  };
  const chip = (b, key, text) => b.addEventListener('click', () => {
    openLevelMenu({ doc, anchor: b, levels: LEVEL_KEYS.map(k => ({ key: k, label: LEVEL_LABELS[k] })), current: key,
      note: `Changes this page only, not what ${levels.name()} can do`,
      onPick: k => {
        if (k === key) { b.focus(); return; }
        const ov = read();
        if (ownLevel(last, text) === k) delete ov[text]; else ov[text] = k;   // the map's own level is the way back
        levels.store[levels.key] = JSON.stringify(ov);
        draw(text);
      } });
  });
  return refreshCapabilities({ fetch, base, demo, onMap: (map, building) => { last = map; lastBuilding = building; draw(); } });
}
const chipOf = (host, text) => [...host.querySelectorAll('.chip')].find(b => b.getAttribute('data-text') === text) || null;
const rectOf = (host, text) => { const b = chipOf(host, text); return b && b.parentNode.getBoundingClientRect ? b.parentNode.getBoundingClientRect() : null; };
/* ★5 glide: the moved line slides from where it was to the end of its new row, 240 ms. */
function glide(li, from) {
  if (!li.getBoundingClientRect) return;
  const to = li.getBoundingClientRect(), dx = from.left - to.left, dy = from.top - to.top;
  if (dx || dy) li.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: 'none' }], { duration: 240, easing: 'cubic-bezier(.2,.8,.2,1)' });
}
