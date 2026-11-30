/* capability-view.js: what an agent will be good at, medium at and not trained for (P12), from
 * GET /api/agents/:id/capabilities; when the map is stale it starts the build and redraws.
 * Drawn on the Profile and under the Create card. Plain: no colour, no motion. Each line names
 * the files it rests on. Roadmap: updates/2026-11-30 CAPABILITY-ON-SCREEN. */
import { postStream } from './post-stream.js';

/* The hints speak about the material, never about the person. */
const LEVELS = [
  { key: 'good', label: 'Good at', hint: 'plenty in the material', none: 'Nothing here yet.' },
  { key: 'medium', label: 'Medium', hint: 'some in the material', none: 'Nothing here yet.' },
  { key: 'notTrained', label: 'Not trained for', hint: 'not in the material yet', none: 'Nothing missing that we know of.' },
];

const fileName = path => String(path || '').split('/').pop();
const fromLine = from => { const names = [...new Set((from || []).map(fileName).filter(Boolean))]; return names.length ? 'from ' + names.join(', ') : ''; };
const lineOf = item => ({ text: String((item && item.text) || ''), from: fromLine(item && item.from) });

/* What to draw, from a map (or null). building: a build is running. */
export function capabilityView(map, name, building = false) {
  return {
    building: building ? `Mapping what ${name} will be good at…` : '',
    rows: LEVELS.map(({ key, label, hint, none }) => {
      const lines = ((map && map[key]) || []).map(lineOf).filter(l => l.text);
      return { label, hint, lines, none: lines.length ? '' : none };
    }),
  };
}

/* POST …/capabilities/build: delta { text }* then done { map, … }. → the map. Throws. */
export function streamCapabilities({ fetch, base }) {
  return postStream({ fetch, url: base + '/capabilities/build', label: 'capabilities',
    onEvent: (event, data) => (event === 'done' && data && data.map) ? data.map : undefined });
}

/* The view as nodes: an optional building line, then a dl of the three rows. */
export function capabilityNodes(doc, view) {
  const el = (tag, cls, text) => { const e = doc.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  const dl = el('dl', 'levels');
  for (const r of view.rows) {
    const row = el('div', 'row'), dd = el('dd');
    dd.append(el('p', 'hint', r.hint));
    if (r.none) dd.append(el('p', 'none', r.none));
    else {
      const ul = el('ul', 'lines');
      for (const l of r.lines) { const li = el('li', '', l.text); if (l.from) li.append(el('span', 'from', ' · ' + l.from)); ul.append(li); }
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
export function mountCapabilities({ doc, host, fetch, base, name, demo = false }) {
  return refreshCapabilities({ fetch, base, demo,
    onMap: (map, building) => host.replaceChildren(...capabilityNodes(doc, capabilityView(map, name, building))) });
}
