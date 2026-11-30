/* folders-section.js: the Folders section of the agent's menu (§T2 · D). One file-row per granted folder:
 * its name, its count, Take back → Taking back… → taken back (+ Undo) in place. Hidden while there are none.
 * The one place grants are seen and taken back; the chat never lists or revokes. */
import { fileRow } from './file-row.js';
// post-stream.js comes in on Undo only: it imports left-side.js, which imports creation-screen.js (this module's user).

const parts = p => String(p).split('/').filter(Boolean);
/* Pure: each grant's shown name. The last part, or the last two when two grants would read the same. */
export function folderNames(grants) {
  const last = g => g.name || parts(g.folder).slice(-1)[0] || g.folder;
  const seen = new Map(); for (const g of grants) seen.set(last(g), (seen.get(last(g)) || 0) + 1);
  return grants.map(g => seen.get(last(g)) > 1 ? parts(g.folder).slice(-2).join('/') : last(g));
}
export const countLine = n => `${Number(n || 0).toLocaleString('en-US')} ${n === 1 ? 'file' : 'files'}`;
export const outLine = r => r && r.learned > 0 ? ' taken back · what it learned stays in Knowledge · ' : ' taken back · ';

/* sec: the <section data-section="folders">. getId(): the agent. onChange(result): a take back or its Undo
 * landed ({ dna, grants }), so the page can redraw the field. */
export function mountFoldersSection({ doc = document, win = doc.defaultView, sec, getId, onChange = () => {} }) {
  const list = sec.querySelector('ul');
  const url = () => `/api/agents/${encodeURIComponent(getId())}/grants`;
  let rows = [];   // [{ folder, key, row }] in shown order

  async function takeBack(folder) {
    const r = await win.fetch(url() + '?path=' + encodeURIComponent(folder), { method: 'DELETE' });
    const data = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(data.error || 'take back: ' + r.status);
    onChange(data); return data;
  }
  async function giveBack(folder) {
    const { postStream } = await import('./post-stream.js');
    const done = await postStream({ fetch: win.fetch, url: url(), label: 'undo take back', body: { path: folder },
      onEvent: (event, data) => event === 'done' ? data : undefined });
    onChange(done);
  }

  /* A newer list of grants. Rows mid-change or taken back stay where they are (nothing moves); a row at rest
   * whose name or count changed is drawn again; new grants come last. */
  function set(grants = []) {
    const names = folderNames(grants), by = new Map(grants.map((g, i) => [g.folder, { g, name: names[i] }]));
    const next = [];
    for (const r of rows) {
      const want = by.get(r.folder);
      if (want && r.row.state === 'rest' && r.key !== key(want)) next.push(make(want));
      else if (want || r.row.state !== 'rest') next.push(r);
      by.delete(r.folder);
    }
    for (const want of by.values()) next.push(make(want));
    rows = next;
    list.replaceChildren(...rows.map(r => r.row.li));
    sec.hidden = !rows.length;
  }
  const key = ({ g, name }) => name + '|' + g.files;
  function make(want) {
    const { g, name } = want;
    const row = fileRow({ doc, path: g.folder, name, remove: () => takeBack(g.folder), restore: () => giveBack(g.folder),
      words: { verb: 'Take back', verbLabel: 'Take back access to ' + name, taking: 'Taking back…', undoLabel: 'Undo taking back ' + name,
        out: outLine, count: countLine(g.files), title: g.folder } });
    return { folder: g.folder, key: key(want), row };
  }

  return { set, info: () => rows.map(r => ({ folder: r.folder, state: r.row.state })) };
}
