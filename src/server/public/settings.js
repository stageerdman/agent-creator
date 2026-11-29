/* settings.js: the Sketcher tab of Settings. Its Instructions save by themselves (no Save button):
   800 ms after typing stops, on blur, on ⌘S and on leaving. One request at a time, a local safety
   copy for every key, and empty never saves. Pure parts (tested in settings.test.mjs); the page
   wiring lives in settings.html. API: GET/PUT/DELETE /api/sketcher/instructions → { text, isDefault }. */

import { LEAVE_WAIT } from './home-button.js';

export const URL_INSTRUCTIONS = '/api/sketcher/instructions';
export const URL_TOOLS = '/api/sketcher/tools';
export const LOCAL_KEY = 'sketcher.instructions.unsaved';
export const TYPE_WAIT = 800;    // ms after the last key
export const SLOW = 300;         // ms before "Saving…" shows at all
export const TIMEOUT = 5000;     // ms: a save slower than this has failed
export const UNDO_FOR = 10000;   // ms "Back to the original." + Undo stay

const tidy = t => String(t ?? '').trim();

/* What the status line shows for each state. dot: 'lit' | 'dim' | null; word: null keeps the old word, hidden. */
export function statusView(state) {
  switch (state) {
    case 'saved': return { dot: 'lit', word: 'Saved', warm: false, action: null };
    case 'typing': return { dot: 'dim', word: null, warm: false, action: null };
    case 'saving': return { dot: 'dim', word: 'Saving…', warm: false, action: null };
    case 'failed': return { dot: null, word: 'Couldn’t save. Your text is still here.', warm: true, action: 'Try again' };
    case 'empty': return { dot: null, word: 'Empty instructions aren’t saved. The Sketcher keeps the last ones.', warm: false, action: null };
    case 'original': return { dot: null, word: 'Back to the original.', warm: false, action: 'Undo' };
    default: return { dot: null, word: '', warm: false, action: null };
  }
}

/* A key the server sends with no words still shows (the list can't hide a real ability). */
export const toolRows = tools => (Array.isArray(tools) ? tools : [])
  .filter(t => t && t.key)
  .map(t => ({ key: String(t.key), name: tidy(t.name) || String(t.key), line: tidy(t.description) }));

export function localCopy(storage) {
  return {
    get: () => { try { return storage.getItem(LOCAL_KEY); } catch { return null; } },
    set: v => { try { storage.setItem(LOCAL_KEY, v); } catch { /* private mode */ } },
    clear: () => { try { storage.removeItem(LOCAL_KEY); } catch { /* private mode */ } },
  };
}

/* GET → { text, isDefault }, or null when it can't be read. */
export async function readInstructions(fetch) {
  try {
    const r = await fetch(URL_INSTRUCTIONS);
    if (!r.ok) return null;
    const b = await r.json();
    return typeof b?.text === 'string' ? { text: b.text, isDefault: !!b.isDefault } : null;
  } catch { return null; }
}

/* The one way it saves. onState(state, { isDefault }) tells the page what to show. */
export function createSaver({ fetch, local, onState = () => {}, timer = setTimeout, clear = clearTimeout,
  typeWait = TYPE_WAIT, slow = SLOW, timeout = TIMEOUT, leaveWait = LEAVE_WAIT }) {
  let saved = null, current = '', typing = 0, flight = null, again = false, failed = false;

  const dirty = () => saved !== null && tidy(current) !== '' && tidy(current) !== saved;
  const put = (text, extra = {}) => fetch(URL_INSTRUCTIONS, {
    method: 'PUT', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ text }), keepalive: true, ...extra,
  });

  function run() {
    const text = current;
    let slowT = timer(() => onState('saving'), slow), outT;
    const out = new Promise(res => { outT = timer(() => res(null), timeout); });
    const call = Promise.resolve().then(() => put(text)).then(r => (r && r.ok ? r.json() : null)).catch(() => null);
    return Promise.race([call, out]).then(body => {
      clear(slowT); clear(outT);
      if (!body || typeof body.text !== 'string') { failed = true; onState('failed'); return false; }
      failed = false;
      saved = tidy(body.text);
      if (tidy(current) === saved) { local.clear(); onState('saved', { isDefault: !!body.isDefault }); }
      return true;
    });
  }

  function save() {
    clear(typing);
    if (saved === null) return Promise.resolve(true);                        // not loaded: never overwrite the real text
    if (!tidy(current)) { onState('empty'); return Promise.resolve(true); }  // empty never saves
    if (flight) { again = true; return flight; }
    if (!dirty()) { if (failed) { failed = false; local.clear(); onState('saved', {}); } return Promise.resolve(true); }
    flight = run().then(ok => {
      flight = null;
      if (again) { again = false; if (dirty()) return save(); }
      return ok;
    });
    return flight;
  }

  return {
    get saved() { return saved; },
    get text() { return current; },
    dirty,
    /* The text the server holds (after GET or DELETE). */
    loaded(text) { saved = tidy(text); current = text; failed = false; },
    edit(text) {
      current = text; local.set(text); clear(typing);
      if (!tidy(text)) { onState('empty'); return; }
      onState('typing');
      typing = timer(save, typeWait);
    },
    blur() { return dirty() || failed ? save() : Promise.resolve(true); },
    save,
    /* Leaving: save now, wait at most leaveWait, never reject. The local copy covers the rest. */
    flush() {
      clear(typing);
      if (!dirty() && !flight) return Promise.resolve(true);
      return Promise.race([save().catch(() => false), new Promise(res => timer(() => res(false), leaveWait))]);
    },
    /* The page closes or reloads: send the last text and don't wait. */
    pagehide() { if (dirty()) { try { put(current).catch(() => {}); } catch { /* closing anyway */ } } },
    /* Use the original: DELETE → the built-in text. Returns it, or null when it failed. */
    async original() {
      clear(typing);
      try {
        const r = await fetch(URL_INSTRUCTIONS, { method: 'DELETE' });
        const b = r && r.ok ? await r.json() : null;
        if (!b || typeof b.text !== 'string') throw new Error('no');
        saved = tidy(b.text); current = b.text; failed = false; local.clear();
        onState('original', { isDefault: true });
        return b.text;
      } catch { onState('failed'); return null; }
    },
  };
}
