/* agent-file-view.js (P6): what an agent file holds, and Import on the home.
 * Share (share-view.js) and Import both list the same "Travels" manifest from here.
 * Spec: Reports/full-ux-prototype-roadmap.md 3.1-3.5, magic report (P6); words agreed with Jony (2026-12-10).
 * Tested in share-view.test.mjs and agent-file-view.test.mjs. */
import { mountIcon } from './agent-icon.js';

export function formatSize(bytes) {
  const b = Math.max(0, +bytes || 0);
  if (b < 1000) return b + ' B';
  if (b < 1e6) return Math.round(b / 1000) + ' KB';
  if (b < 1e9) return (b / 1e6).toFixed(1).replace(/\.0$/, '') + ' MB';
  return (b / 1e9).toFixed(1).replace(/\.0$/, '') + ' GB';
}

const live = l => (l || []).filter(f => f && f.name && f.state !== 'removed');

/* The Knowledge row: how many files its text came from. n null: not known; 0: no row. */
export function knowledgeLine(n) {
  if (n == null) return 'Knowledge · text only';
  return n ? `Knowledge · text from ${n} file${n === 1 ? '' : 's'}` : null;
}

/* What travels. knowledge: the count of files the text came from (null: unknown, 0: none).
 * Skills only when there are some (the same rule as DNA). */
export function travels({ knowledge = 0, skills = 0 } = {}) {
  const k = knowledgeLine(knowledge);
  return ['Name', 'Face', 'Soul', 'Instructions', ...(k ? [k] : []), ...(skills ? ['Skills'] : [])];
}
/* An agent on its page: knowledge from its live RAG files (unknown when the page has no list). */
export const travelsOf = (a, skills = []) =>
  travels({ knowledge: a && Array.isArray(a.knowledge) ? live(a.knowledge).length : null, skills: (skills || []).length });

/* What stays here: exactly these four. */
export const STAYS = ['Original files', 'Capability map', 'Quality report', 'Talks'];

export const madeLine = (name, size) => `Made ${name} · ${formatSize(size)}`;
export const BROKEN = 'This agent file can’t be opened. It may be damaged or not an agent file.';
export const NEWER = 'This agent file was made by a newer version of the app.';

/* A list of lit dots (Travels) or dim dots (Stays here). */
export function manifestList(doc, rows, dim = false) {
  const ul = doc.createElement('ul'); ul.className = 'manifest';
  for (const text of rows) {
    const li = doc.createElement('li'), dot = doc.createElement('span');
    dot.className = dim ? 'dot dim' : 'dot'; dot.setAttribute('aria-hidden', 'true');
    li.append(dot, doc.createTextNode(text)); ul.append(li);
  }
  return ul;
}

/* Sends the picked file's bytes. → { status, body } (body null when not JSON). */
async function send(fetch, url, bytes) {
  const r = await fetch(url, { method: 'POST', headers: { 'content-type': 'application/octet-stream' }, body: bytes });
  let body = null; try { body = await r.json(); } catch {}
  return { status: r.status, body };
}

/* FULL-UX 3.4-3.5 Import, on the home: one quiet line at the end of the list opens the Mac file picker.
 * The picked file is read (nothing written) and shown in the list's place: face, name, soul, Travels, Add to agents.
 * Name clash: Keep both or Cancel (never a silent overwrite). Broken: one plain reason and Back.
 * Added: the panel closes and onAdded(agent) puts the new row in the list. Esc closes; focus back to the line.
 * pick(): resolves the chosen File (or null); tests pass their own. */
export function mountImport({ doc = document, button, host, hide = [], fetch = globalThis.fetch && globalThis.fetch.bind(globalThis),
  pick = () => pickFile(doc), onAdded = () => {}, face = mountIcon } = {}) {
  let panel = null, onKey = null, was = [], icon = null, busy = false, lastPreview = null;
  const el = (tag, cls, text) => { const e = doc.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  const act = (text, main, fn) => { const b = el('button', main ? 'act main' : 'act', text); b.type = 'button'; b.addEventListener('click', fn); return b; };

  function open(nodes, focus) {
    if (!panel) {
      panel = el('section', 'panel'); panel.id = 'import-panel'; panel.setAttribute('aria-label', 'Import an agent file');
      was = [button, ...hide].map(n => [n, n.hidden]); for (const [n] of was) n.hidden = true;
      host.append(panel);
      onKey = e => { if (e.key === 'Escape') close(); };
      doc.addEventListener('keydown', onKey);
    }
    if (icon) { icon.destroy && icon.destroy(); icon = null; }
    panel.textContent = ''; panel.append(el('h2', null, 'Import an agent file'), ...nodes);
    if (focus) focus.focus();
  }

  function broken(error) {
    const back = act('Back', true, () => close());
    const actions = el('div', 'actions'); actions.append(back);
    open([el('p', 'reason', /newer than this app/i.test(String(error || '')) ? NEWER : BROKEN), actions], back);
  }

  function preview(p, bytes) {
    const who = el('div', 'who');
    const words = el('div'); words.append(el('p', 'name', p.name));
    if (p.description) words.append(el('p', 'soul', p.description));
    who.append(words);
    const go = el('div', 'travels');
    go.append(el('h3', null, 'Travels'), manifestList(doc, travels({ knowledge: (p.sources || []).length, skills: p.skills || 0 })));
    const nodes = [who, go], actions = el('div', 'actions');
    let main;
    if (p.clash) {
      nodes.push(el('p', 'note', `You already have an agent called ${p.clash.name}.`));
      main = act('Keep both', true, () => add(bytes, true)); actions.append(main, act('Cancel', false, () => close()));
    } else { main = act('Add to agents', true, () => add(bytes, false)); actions.append(main, act('Back', false, () => close())); }
    nodes.push(actions);
    open(nodes, main);
    icon = face(null, { name: p.name, look: p.look, photo: p.photo },
      { size: 72, doc, files: (p.sources || []).map((name, i) => ({ id: name, name, addedAt: new Date(Date.UTC(2026, 0, 1, 0, 0, i)).toISOString() })) });
    who.prepend(icon.el);
  }

  async function add(bytes, keepBoth) {
    if (busy) return; busy = true;
    try {
      const { status, body } = await send(fetch, '/api/agents/import' + (keepBoth ? '?clash=keep-both' : ''), bytes);
      if (status === 200 && body && body.agent) { close({ focus: false }); onAdded(body.agent); return; }
      if (status === 409 && body && body.clash) return preview({ ...lastPreview, clash: body.clash }, bytes);
      broken(body && body.error);
    } catch { broken(); } finally { busy = false; }
  }

  async function choose() {
    if (busy) return;
    const file = await pick(); if (!file) return;
    busy = true;
    try {
      const bytes = await file.arrayBuffer();
      const { status, body } = await send(fetch, '/api/agents/import/preview', bytes);
      if (status === 200 && body && body.name) { lastPreview = body; return preview(body, bytes); }
      broken(body && body.error);
    } catch { broken(); } finally { busy = false; }
  }

  /* { focus: false }: closed because you went on elsewhere; focus stays where you are. */
  function close({ focus = true } = {}) {
    if (!panel) return;
    if (icon) { icon.destroy && icon.destroy(); icon = null; }
    panel.remove(); panel = null; lastPreview = null;
    doc.removeEventListener('keydown', onKey); onKey = null;
    for (const [n, h] of was) n.hidden = h;
    if (focus) button.focus();
  }
  button.addEventListener('click', () => (panel ? close() : choose()));
  return { open: choose, close, isOpen: () => !!panel };
}

/* The Mac file picker, .agent files only. → the File, or null when nothing was chosen. */
export function pickFile(doc = document) {
  return new Promise(resolve => {
    const input = doc.createElement('input'); input.type = 'file'; input.accept = '.agent'; input.hidden = true;
    input.addEventListener('change', () => { resolve(input.files && input.files[0] || null); input.remove(); });
    input.addEventListener('cancel', () => { resolve(null); input.remove(); });
    doc.body.append(input); input.click();
  });
}
