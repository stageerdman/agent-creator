/* The folder ask card in the Sketcher chat (DESIGN.md §T2 A–C): "See a folder?", Browse Folder opens
   the Finder folder dialog (POST /api/pick-folder), the answer goes to POST /api/agents/:id/cards/:cardId,
   and the card goes quiet with its receipt line, counted live while the folder is scanned. */
import { postStream } from './post-stream.js';

export const LIVE_MS = 500;   // the live count changes at most twice a second
export const FAIL_LINE = 'Couldn’t open that folder. Try Browse Folder again.';
export const FINE_PRINT = 'Only the folder you pick. What Sketcher reads is sent to Claude to work on.';

/* Past `max` characters, the middle gives way to an ellipsis (both ends stay readable). */
export function middleTruncate(s, max = 40) {
  s = String(s || '');
  if (s.length <= max) return s;
  const keep = max - 1, head = Math.ceil(keep / 2);
  return s.slice(0, head) + '…' + s.slice(s.length - (keep - head));
}

const ANSWERED = new Set(['granted', 'denied', 'already']);
const count = n => Number(n || 0).toLocaleString('en-US');
const filesWord = n => `${count(n)} ${n === 1 ? 'file' : 'files'}`;

/* The quiet card's line, as parts: [{ text, strong? }]. scanning: the count so far, with an ellipsis. */
export function receiptParts(card, { scanning = false, files = 0 } = {}) {
  const c = card || {}, name = c.name || '';
  if (scanning) return [{ text: name, strong: true }, { text: ` · ${filesWord(files)}…` }];
  if (c.state === 'denied') return [{ text: 'Not now' }];
  if (c.state === 'already') return [{ text: 'Already sees ' }, { text: name, strong: true }];
  const r = c.receipt || {};
  const rest = [filesWord(r.files || 0)];
  if (r.media) rest.push(`${count(r.media)} ${r.media === 1 ? 'recording needs' : 'recordings need'} a transcript`);
  if (r.scans) rest.push(`${count(r.scans)} ${r.scans === 1 ? 'is a scan' : 'are scans'}`);
  if (r.unreadable) rest.push(`${count(r.unreadable)} can’t be read`);
  if (c.firstGrant) rest.push('You can take it back under Folders.');
  return [{ text: name, strong: true }, { text: ' · ' + rest.join(' · ') }];
}
export const receiptLine = (card, live) => receiptParts(card, live).map(p => p.text).join('');

/* The page's folder cards. log: the chat log; getId() the agent's id.
   onFiles(files) per scanned batch; onDone(done) once the answer is saved. */
export function mountFolderCard({ doc, win, log, getId, onFiles = () => {}, onDone = () => {} }) {
  let live = null;   // the card still asking: { el, err }

  const p = (cls, text) => { const el = doc.createElement('p'); if (cls) el.className = cls; el.textContent = text; return el; };
  const lineOf = parts => {
    const line = doc.createElement('p'); line.setAttribute('role', 'status');
    for (const x of parts) { if (x.strong) { const s = doc.createElement('strong'); s.textContent = x.text; line.append(s); } else line.append(x.text); }
    return line;
  };

  function show(card, after = null) {
    if (!card || card.kind !== 'folder' || card.state !== 'asking') return null;
    if (live) { live.fail(false); live.el.remove(); }   // replaced: an older card still asking goes

    const el = doc.createElement('div'); el.className = 'card folder'; el.setAttribute('data-card', card.id);
    const ask = [p('', 'See a folder?')];
    if (card.hint) { const h = p('hint', `Sketcher suggests ${middleTruncate(card.hintLabel || card.hint)}.`); h.setAttribute('title', card.hint); ask.push(h); }
    if (card.first) ask.push(p('fine', FINE_PRINT));
    const row = doc.createElement('div'); row.className = 'row';
    const browse = doc.createElement('button'); browse.type = 'button'; browse.textContent = 'Browse Folder';
    const no = doc.createElement('button'); no.type = 'button'; no.className = 'plain'; no.textContent = 'Not now';
    row.append(browse, no); ask.push(row);
    el.append(...ask);

    let err = null;
    const fail = on => {
      if (!on) { if (err) err.remove(); err = null; return; }
      if (!err) { err = doc.createElement('div'); err.className = 'sketcher err'; err.textContent = FAIL_LINE; el.after(err); }
    };
    const asking = () => { el.classList.remove('quiet'); el.replaceChildren(...ask); browse.disabled = false; browse.textContent = 'Browse Folder'; no.hidden = false; };
    const quiet = parts => { el.classList.add('quiet'); el.replaceChildren(lineOf(parts)); };

    async function answer(reply) {
      browse.disabled = true; no.hidden = true;
      let seen = 0, shown = false, timer = 0;
      const tick = () => { timer = 0; shown = true; quiet(receiptParts(card, { scanning: true, files: seen })); };
      const onEvent = (event, data) => {
        if (event === 'done') return data || {};
        if (event !== 'files' || !data || !Array.isArray(data.files)) return;
        seen += data.files.length; onFiles(data.files);
        if (!shown) tick(); else if (!timer) timer = win.setTimeout(tick, LIVE_MS);
      };
      try {
        const done = await postStream({ fetch: win.fetch.bind(win), url: `/api/agents/${encodeURIComponent(getId())}/cards/${encodeURIComponent(card.id)}`, label: 'folder card', body: reply, onEvent });
        win.clearTimeout(timer);
        if (live && live.el === el) live = null;
        quiet(receiptParts(done.card || { ...card, state: 'denied' }));
        onDone(done);
      } catch {
        win.clearTimeout(timer);
        asking(); fail(true);
      }
    }
    browse.addEventListener('click', async () => {
      if (browse.disabled) return;
      browse.disabled = true; browse.textContent = 'Choosing…'; no.hidden = true; fail(false);
      let picked;
      try {
        const r = await win.fetch('/api/pick-folder', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ hint: card.hint || '' }) });
        if (!r.ok) throw new Error(`pick-folder: status ${r.status}`);
        picked = (await r.json()) || {};
      } catch { asking(); fail(true); return; }
      await answer(picked.path ? { answer: 'yes', path: picked.path } : { answer: 'no' });   // Finder cancelled reads as Not now
    });
    no.addEventListener('click', () => { if (!browse.disabled) { fail(false); answer({ answer: 'no' }); } });

    if (after && after.parentNode) after.after(el); else log.append(el);
    live = { el, fail };
    log.scrollTop = log.scrollHeight;
    return el;
  }
  /* After a reload: a card still asking comes back open; an answered one as its quiet line. */
  function restore(card) {
    if (!card || card.kind !== 'folder') return null;
    if (card.state === 'asking') return show(card);
    if (!ANSWERED.has(card.state)) return null;
    const el = doc.createElement('div'); el.className = 'card folder quiet'; el.setAttribute('data-card', card.id);
    el.append(lineOf(receiptParts(card)));
    log.append(el);
    return el;
  }
  return { show, restore, asking: () => !!live };
}
