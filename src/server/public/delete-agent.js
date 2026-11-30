/* delete-agent.js (FULL-UX L3, UJ12): the one way to delete a created agent. A quiet "Delete [Name]…" at the
 * very bottom of DNA (what it is made of, last thing: never next to Talk). It opens a panel in place of the views,
 * the same way Share does (one-panel.js): "Delete [Name]?", two plain lines, Cancel (has focus) and "Delete [Name]".
 * Delete → DELETE /api/agents/:id → Home. Cancel and Esc change nothing. Never in demo (demo writes nothing).
 * Home's right-click menu (card-menu.js) opens the very same sheet (openDeleteSheet), in the list's place.
 * Tested in delete-agent.test.mjs. */
import { claimPanel, releasePanel } from './one-panel.js';

export const deleteWords = n => ({
  act: `Delete ${n}…`, title: `Delete ${n}?`, files: 'Your files on this Mac aren’t touched.',
  undo: 'This can’t be undone.', cancel: 'Cancel', confirm: `Delete ${n}`, failed: 'It couldn’t be deleted. Try again.',
});

/* The confirm sheet itself, the only place that calls DELETE. put(panel): where it goes. hide: what it stands in for
 * (hidden while open, given back as it was). onDeleted() after the server said yes; onClose() after Cancel or Esc. */
export function openDeleteSheet({ doc = document, put, hide = [], id, name, fetch = window.fetch.bind(window), onDeleted = () => {}, onClose = () => {} }) {
  const w = deleteWords(name);
  let busy = false, open = true;
  const panel = doc.createElement('section'); panel.id = 'delete-panel'; panel.className = 'panel';
  panel.setAttribute('role', 'alertdialog'); panel.setAttribute('aria-label', w.title);
  const h = doc.createElement('h2'); h.textContent = w.title;
  const files = doc.createElement('p'); files.className = 'note'; files.textContent = w.files;
  const undo = doc.createElement('p'); undo.className = 'note'; undo.textContent = w.undo;
  const err = doc.createElement('p'); err.className = 'note err'; err.setAttribute('role', 'alert'); err.hidden = true; err.textContent = w.failed;
  const actions = doc.createElement('div'); actions.className = 'actions';
  const cancel = doc.createElement('button'); cancel.type = 'button'; cancel.className = 'act'; cancel.textContent = w.cancel;
  const yes = doc.createElement('button'); yes.type = 'button'; yes.className = 'act danger'; yes.textContent = w.confirm;
  actions.append(cancel, yes);
  panel.append(h, files, undo, actions, err);

  claimPanel(doc, close);
  const was = hide.filter(Boolean).map(n => [n, n.hidden]); for (const [n] of was) n.hidden = true;
  put(panel);
  const onKey = e => { if (e.key === 'Escape') close(); };
  doc.addEventListener('keydown', onKey);
  cancel.addEventListener('click', () => close());
  yes.addEventListener('click', async () => {
    if (busy) return; busy = true; err.hidden = true;
    let ok = false;
    try { const r = await fetch('/api/agents/' + encodeURIComponent(id), { method: 'DELETE' }); ok = r.ok; } catch {}
    busy = false;
    if (ok) { close({ deleted: true }); return; }
    err.hidden = false;
  });
  cancel.focus();

  function close({ deleted = false } = {}) {
    if (!open) return;
    open = false;
    panel.remove(); releasePanel(doc, close);
    doc.removeEventListener('keydown', onKey);
    for (const [n, was0] of was) n.hidden = was0;
    deleted ? onDeleted() : onClose();
  }
  return { close, isOpen: () => open, panel };
}

/* host: the DNA section (the act goes last in it). header/views: as Share. go(url): leave the page. */
export function mountDelete({ doc = document, host, header, views, id, name, fetch = window.fetch.bind(window), go = url => location.assign(url) }) {
  const part = doc.createElement('section'); part.className = 'part delete';
  const act = doc.createElement('button'); act.type = 'button'; act.className = 'act';
  part.append(act); host.append(part);
  let sheet = null;
  const label = () => { act.textContent = deleteWords(name()).act; };
  label();

  function open() {
    if (sheet) return;
    sheet = openDeleteSheet({ doc, put: p => header.after(p), hide: [views], id, name: name(), fetch,
      onDeleted: () => { sheet = null; go('/'); },
      onClose: () => { sheet = null; act.focus(); } });
  }
  function close() { if (sheet) sheet.close(); }
  act.addEventListener('click', open);
  return { open, close, isOpen: () => !!sheet, rename: label, act };
}
