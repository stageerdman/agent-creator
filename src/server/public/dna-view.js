/* dna-view.js: the DNA tab's controls (design/profile-dna-switch.md Phase 2).
 * Instructions in place (with Saved · Undo) → Skills (only if any) → Made from → RAG files → Quality.
 * Each file has one row (file-row.js); a part of the instructions lights the rows of the files behind it. */
import { inlineField } from './inline-field.js';
import { fileRow } from './file-row.js';
import { renderMarkdown } from './markdown.js';
import { lightOnce } from './new-agent.js';
import { mountRun } from './run-view.js';

const norm = s => String(s || '').replace(/[*_`#>\-\[\]()]/g, ' ').replace(/\s+/g, ' ').trim().toLowerCase();
const base = p => String(p || '').split('/').pop();

/* 2.3. The quiet line under a part, from the saved parts ({ text, files, by }). Never a guessed link. */
export function partNote(blockText, parts) {
  const t = norm(blockText);
  const hit = t && (parts || []).find(p => { const q = norm(p && p.text); return q && (q.includes(t) || t.includes(q)); });
  if (hit && Array.isArray(hit.files) && hit.files.length) return { text: 'From ' + hit.files.map(base).join(', '), files: hit.files.slice() };
  if (hit && hit.by === 'hand') return { text: 'Written by you', files: [] };
  if (hit && hit.by) return { text: 'Written in chat', files: [] };
  return { text: 'No file known', files: [] };
}

/* 2.3. Made from: the DNA files that are not in Knowledge. No name shows twice on the tab. */
export function madeFromFiles(dna, knowledgePaths) {
  const inK = new Set(knowledgePaths || []);
  return (dna || []).filter(f => f && f.state !== 'removed' && !inK.has(f.id || f.path))
    .map(f => ({ path: f.id || f.path, name: f.name || base(f.id || f.path), size: f.sizeBytes ?? f.size ?? null }));
}

/* Draws the parts into host. → { rowFor(nameOrPath), quality } (quality: the host for quality-view.js). */
export async function mountDna({ doc = document, host, fetch, base: url, name, instructions = '', parts = [], dna = [], reduced = false }) {
  const el = (tag, cls, text) => { const e = doc.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  const win = doc.defaultView;
  const call = async (method, path, body, raw) => {
    const o = { method }; if (raw) o.body = raw; else if (body !== undefined) { o.headers = { 'content-type': 'application/json' }; o.body = JSON.stringify(body); }
    const r = await fetch(url + path, o); if (!r.ok) throw new Error(method + ' ' + path + ': ' + r.status); return r.json().catch(() => null);
  };
  const get = (path, fb) => call('GET', path).catch(() => fb);
  const light = n => lightOnce(n, { reduced, win });
  const part = (title, ...body) => { const s = el('section', 'part'); s.append(el('h2', '', title), ...body); return s; };
  const rows = new Map();   // path → fileRow, Made from and RAG alike
  const rowFor = key => rows.get(key) || [...rows.values()].find(r => base(r.path) === base(key)) || null;

  const [skillsRes, sourcesRes] = await Promise.all([get('/skills', { skills: [] }), get('/knowledge/sources', { sources: [] })]);
  const skills = (skillsRes && skillsRes.skills) || [], sources = ((sourcesRes && sourcesRes.sources) || []).filter(s => s && s.state !== 'removed');

  // 2.1 Instructions: one multi-line field; at rest each block is a part you can hover or focus (2.3).
  const ins = el('div', 'instructions md');
  const lit = new Map();   // block → last light time: the same part won't re-light within 700 ms
  let shown = null;
  const leave = () => { if (!shown) return; shown.note.remove(); shown.names.forEach(n => n.classList.remove('linked')); shown = null; };
  const enter = block => {
    leave();
    const n = partNote(block.textContent, parts), note = el('p', 'part-note', n.text);
    block.after(note);
    const names = n.files.map(rowFor).filter(Boolean).map(r => r.li.firstElementChild || r.li);
    shown = { block, note, names };
    if (reduced) names.forEach(x => x.classList.add('linked'));
    else { const now = Date.now(); if (!(now - (lit.get(block) || 0) < 700)) { lit.set(block, now); n.files.forEach(f => { const r = rowFor(f); if (r) r.light(); }); } }
  };
  const render = t => {
    const frag = renderMarkdown(doc, t);
    for (const b of [...frag.children]) {
      b.tabIndex = 0; let timer = 0;
      b.addEventListener('mouseenter', () => { timer = (win || globalThis).setTimeout(() => enter(b), 150); });
      b.addEventListener('mouseleave', () => { (win || globalThis).clearTimeout(timer); if (shown && shown.block === b) leave(); });
      b.addEventListener('focus', () => enter(b));
      b.addEventListener('blur', () => { if (shown && shown.block === b) leave(); });
    }
    return frag;
  };
  const insPart = part('Instructions', ins);
  inlineField({ doc, node: ins, label: 'Instructions', value: instructions, empty: 'No instructions yet', multiline: true, undo: true,
    render, save: text => call('PUT', '/system-prompt', { text }), onSaved: () => leave() });

  // 2.2 Skills, only when there are any. One open at a time.
  let skillsPart = null;
  if (skills.length) {
    const list = el('ul', 'names skills'); let open = null;
    for (const s of skills) {
      const li = el('li'), b = el('button', 'skill', `${s.name} · ${s.fileCount || 0} file${s.fileCount === 1 ? '' : 's'}`);
      b.type = 'button'; b.setAttribute('aria-expanded', 'false'); li.append(b); list.append(li);
      b.addEventListener('click', async () => {
        const was = open; if (open) { open.box.remove(); open.b.setAttribute('aria-expanded', 'false'); open = null; }
        if (was && was.b === b) return;
        const box = el('div', 'skill-body'), node = el('div', 'md'); box.append(node); li.append(box);
        open = { b, box }; b.setAttribute('aria-expanded', 'true');
        const sk = await get('/skills/' + encodeURIComponent(s.id), null);
        inlineField({ doc, node, label: s.name, value: (sk && sk.body) || '', empty: 'Nothing written yet', multiline: true,
          render: t => renderMarkdown(doc, t), save: body => call('PUT', '/skills/' + encodeURIComponent(s.id), { body }) });
      });
    }
    skillsPart = part('Skills', list);
  }

  // A list of file rows, with its plain empty line kept in step.
  const fileList = (none, extra) => {
    const ul = el('ul', 'names files'), empty = el('p', 'none', none);
    const sync = () => { empty.hidden = ul.children.length > 0; };
    const add = r => { rows.set(r.path, r); ul.append(r.li); sync(); };
    return { ul, empty, add, sync, nodes: extra ? [ul, empty, extra] : [ul, empty] };
  };

  // 2.3 Made from: DNA files not in Knowledge.
  const made = fileList('No files yet');
  for (const f of madeFromFiles(dna, sources.map(s => s.path))) made.add(fileRow({ doc, path: f.path, name: f.name, where: name(), light,
    remove: () => call('DELETE', '/files?path=' + encodeURIComponent(f.path)),
    restore: () => call('POST', '/files', { files: [{ path: f.path, size: f.size }] }) }));

  // 2.4 RAG files: Remove (off) + Undo (on, learned again), and Add… as the last line.
  const learnOf = async path => { const b = await call('POST', '/knowledge/build'); const s = ((b && b.sources) || []).find(x => x.path === path); return { text: s ? s.text : 'ok' }; };
  const ragRow = (path, nm, size) => fileRow({ doc, path, name: nm || base(path), where: 'Knowledge', learn: true, light,
    remove: () => call('DELETE', '/knowledge/sources?path=' + encodeURIComponent(path)),
    restore: async () => { await call('POST', '/sections/knowledge/files', { files: [{ path, size }] }); return learnOf(path); } });
  const input = el('input'); input.type = 'file'; input.multiple = true; input.hidden = true; input.setAttribute('aria-hidden', 'true'); input.tabIndex = -1;
  const addBtn = el('button', 'add', 'Add…'); addBtn.type = 'button'; addBtn.setAttribute('aria-label', 'Add files to Knowledge');
  const addLine = el('p', 'add-line'); addLine.append(addBtn, input);
  const rag = fileList('None in Knowledge', addLine);
  for (const s of sources) rag.add(ragRow(s.path, s.name, s.size));
  addBtn.addEventListener('click', () => input.click());
  // The Knowledge workflow (design-jony.md §3–4): its status line under the title, its state on these rows.
  const runLine = el('p');
  const drop = path => { const r = rowFor(path); if (!r) return; rows.delete(r.path); r.li.remove(); rag.sync(); };
  const run = mountRun({ doc, fetch, url, line: runLine, list: rag.ul, rowFor, win,
    addRow: f => { const r = ragRow(f.path, f.name); rag.add(r); return r; },
    onDone: ({ out }) => out.forEach(drop) });
  input.addEventListener('change', async () => {
    const picked = [...(input.files || [])]; input.value = '';
    // All rows show at once; each file is saved, then one run reads them all. A file that can't be saved goes.
    const added = picked.map(file => { const r = ragRow(file.name, file.name, file.size); rag.add(r); return { file, r }; });
    await Promise.all(added.map(async ({ file, r }) => {
      try {
        await call('POST', '/sections/knowledge/files', { files: [{ path: file.name, size: file.size }] });
        await call('PUT', '/sources?path=' + encodeURIComponent(file.name), undefined, file);
      } catch { drop(r.path); }
    }));
    if (added.some(({ r }) => rows.has(r.path))) run.start();
  });

  const quality = el('div', 'quality');
  host.replaceChildren(...[insPart, skillsPart, part('Made from', ...made.nodes), part('RAG files', runLine, ...rag.nodes), part('Quality', quality)].filter(Boolean));
  made.sync(); rag.sync();
  run.resume().catch(() => null);
  return { rowFor, quality };
}
