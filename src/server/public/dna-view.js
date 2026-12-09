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
const folderOf = p => String(p || '').split('/').slice(-2, -1)[0] || '';
export const TOO_BIG = 50 * 1024 * 1024;   // G2: the most a plain browser sends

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

/* Draws the parts into host. → { rowFor(path), rowByName(nameOrPath), quality } (quality: the host for quality-view.js). */
export async function mountDna({ doc = document, host, fetch, base: url, name, instructions = '', parts = [], dna = [], reduced = false, runHost = null, reveal = () => {} }) {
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
  const rowFor = key => rows.get(key) || null;   // G22: by full path only
  // A chat's Used link or a part's note may name a file without its folder: found only when the name is unique.
  const rowByName = key => { if (rows.has(key)) return rows.get(key); const hits = [...rows.values()].filter(r => base(r.path) === base(key)); return hits.length === 1 ? hits[0] : null; };
  // G22: only when two rows have the same name, each shows its folder in quiet text.
  const folders = () => {
    const count = new Map();
    for (const r of rows.values()) count.set(base(r.path), (count.get(base(r.path)) || 0) + 1);
    for (const r of rows.values()) r.folder = count.get(base(r.path)) > 1 ? folderOf(r.path) : '';
  };

  const appInfo = fetch('/api/app').then(r => (r.ok ? r.json() : null)).catch(() => null);
  const [skillsRes, sourcesRes, appRes] = await Promise.all([get('/skills', { skills: [] }), get('/knowledge/sources', { sources: [] }), appInfo]);
  const inApp = !!(appRes && appRes.app);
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
    const names = n.files.map(rowByName).filter(Boolean).map(r => r.li.firstElementChild || r.li);
    shown = { block, note, names };
    if (reduced) names.forEach(x => x.classList.add('linked'));
    else { const now = Date.now(); if (!(now - (lit.get(block) || 0) < 700)) { lit.set(block, now); n.files.forEach(f => { const r = rowByName(f); if (r) r.light(); }); } }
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
    const add = r => { rows.set(r.path, r); ul.append(r.li); sync(); folders(); };
    return { ul, empty, add, sync, nodes: extra ? [ul, empty, extra] : [ul, empty] };
  };

  // 2.3 Made from: DNA files not in Knowledge.
  const made = fileList('No files yet');
  for (const f of madeFromFiles(dna, sources.map(s => s.path))) made.add(fileRow({ doc, path: f.path, name: f.name, where: name(), light,
    remove: () => call('DELETE', '/files?path=' + encodeURIComponent(f.path)),
    restore: () => call('POST', '/files', { files: [{ path: f.path, size: f.size }] }) }));

  // 2.4 RAG files: Remove (off) + Undo (on, learned again by the Knowledge run), and Add… as the last line.
  // A run that stops at the gate or breaks off shows its own state on the row.
  const learn = async () => (await run.start()) === 'done' ? { text: 'ok' } : undefined;
  const ragRow = (path, nm, size) => fileRow({ doc, path, name: nm || base(path), where: 'Knowledge', learn: true, light,
    remove: () => call('DELETE', '/knowledge/sources?path=' + encodeURIComponent(path)),
    restore: async () => { await call('POST', '/sections/knowledge/files', { files: [{ path, size }] }); return learn(); } });
  const input = el('input'); input.type = 'file'; input.multiple = true; input.hidden = true; input.setAttribute('aria-hidden', 'true'); input.tabIndex = -1;
  const addBtn = el('button', 'add', 'Add…'); addBtn.type = 'button'; addBtn.setAttribute('aria-label', 'Add files to Knowledge');
  const addLine = el('p', 'add-line'); addLine.append(addBtn, input);
  const rag = fileList('None in Knowledge', addLine);
  for (const s of sources) rag.add(ragRow(s.path, s.name, s.size));
  // G2: in the app, Add opens the Mac file picker; in a plain browser, the browser's own.
  addBtn.addEventListener('click', () => (inApp ? pickInApp() : input.click()));
  // The Knowledge workflow (design-jony.md §3–4): its status line under the title, its state on these rows.
  // F1.2: with a runHost (the page header's section.run) the line lives there, above the tabs; the host shows with it.
  const runLine = el('p');
  if (runHost) runHost.replaceChildren(runLine);
  const drop = path => { const r = rowFor(path); if (!r) return; rows.delete(r.path); r.li.remove(); rag.sync(); folders(); };
  const run = mountRun({ doc, fetch, url, line: runLine, list: rag.ul, rowFor, win, reveal,
    onChange: () => { if (runHost) runHost.hidden = runLine.hidden; },
    addRow: f => { const r = ragRow(f.path, f.name); rag.add(r); return r; } });   // G24: left-out rows stay
  const verb = (text, aria, on) => { const b = el('button', 'row-verb', text); b.type = 'button'; b.setAttribute('aria-label', aria); b.addEventListener('click', on); return b; };
  const say = (text, bad) => { const s = el('span', 'row-note' + (bad ? ' err' : ''), text); if (bad) s.setAttribute('role', 'alert'); return s; };
  // Leave out: the file never got in, so its row goes (a half-saved file is taken off quietly).
  const leaveOut = (r, saved) => { drop(r.path); addBtn.focus(); if (saved) call('DELETE', '/knowledge/sources?path=' + encodeURIComponent(r.path)).catch(() => null); };
  // A picked file with a real path joins Knowledge like a drop; a browser's file has no path, so its bytes are sent.
  const join = f => call('POST', '/sections/knowledge/files', { files: [{ path: f.path, size: f.size }] });
  const send = async file => { await join({ path: file.name, size: file.size }); await call('PUT', '/sources?path=' + encodeURIComponent(file.name), undefined, file); };
  // G23: a failed Add keeps its row: `Couldn't add it` · `Try again` (shows `Adding…`) · `Leave out`.
  const failed = (r, save, focus = false) => {
    const again = verb('Try again', 'Try adding ' + r.name + ' again', async () => {
      r.show([say('Adding…')]);
      try { await save(); r.show(null); run.start(); }
      catch { failed(r, save, true); }
    });
    r.show([say('Couldn’t add it', true), again, verb('Leave out', 'Leave out ' + r.name, () => leaveOut(r, true))]);
    if (focus) again.focus();
  };
  // All rows show at once; each file is added, then one run reads them all.
  const addAll = async picked => {
    const added = picked.map(f => {
      let r = rowFor(f.path);
      if (!r) { r = ragRow(f.path, f.name, f.size); rag.add(r); }
      return { f, r };
    });
    const ok = await Promise.all(added.map(async ({ f, r }) => {
      if (f.big) { tooBig(r); return false; }
      try { await f.save(); return true; } catch { failed(r, f.save); return false; }
    }));
    if (ok.some(Boolean)) run.start();
  };
  const pickInApp = async () => {
    const r = await fetch('/api/pick-files', { method: 'POST' }).then(x => (x.ok ? x.json() : null)).catch(() => null);
    const files = (r && r.files) || [];
    if (files.length) await addAll(files.map(f => ({ ...f, save: () => join(f) })));
  };
  // G2: in a plain browser a file over 50 MB is not sent. Files known by their path are never capped.
  const tooBig = r => r.show([say('Too big to send from a browser · Add it in the app'), verb('Leave out', 'Leave out ' + r.name, () => leaveOut(r, false))]);
  input.addEventListener('change', async () => {
    const picked = [...(input.files || [])]; input.value = '';
    await addAll(picked.map(file => ({ path: file.name, name: file.name, size: file.size, big: file.size > TOO_BIG, save: () => send(file) })));
  });

  const quality = el('div', 'quality');
  host.replaceChildren(...[insPart, skillsPart, part('Made from', ...made.nodes), part('RAG files', ...(runHost ? [] : [runLine]), ...rag.nodes), part('Quality', quality)].filter(Boolean));
  made.sync(); rag.sync();
  // F4.1: after joining what is there, keep an eye out for a run started somewhere else.
  const resumed = run.resume().catch(() => null).then(s => { run.watch(); return s; });
  return { rowFor, rowByName, quality, run, resumed };
}
