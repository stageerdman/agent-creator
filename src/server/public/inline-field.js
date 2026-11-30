/* inline-field.js: one text, edited in place (design/profile-dna-switch.md §1). Used for the name, the
 * description, the instructions and a skill.
 * At rest it is the text as it was. Click or Enter opens it in place; Enter (⌘Enter when multi-line) or
 * clicking away saves; Esc puts the old text back. `Saved` for 1.2 s; a failure keeps the text and the field. */
export const SAVED_MS = 1200;
export const FAILED = 'Couldn’t save. Try again.';

/* Pure: what the field would save. Single line: no line breaks, trimmed, cut at max. */
export function cleanText(raw, { multiline = false, max = 0 } = {}) {
  let t = String(raw ?? '').replace(/\r/g, '');
  t = multiline ? t.replace(/\s+$/, '').replace(/^\n+/, '') : t.replace(/\n+/g, ' ').trim();
  return max ? t.slice(0, max) : t;
}

/* node: the element that shows the text (h1, p, div). save(text) → Promise; it throws when the server says no.
 * value: the text that is theirs. auto: shown at rest when value is empty, and the placeholder while editing.
 * empty: shown (quiet) at rest when there is neither. required: an empty field never saves (the old text comes back).
 * count: show "n / max" once the text is past this many characters. render(node, text): how the text looks at rest. */
export function inlineField({ doc = document, node, label, value = '', auto = '', empty = '', multiline = false, max = 0, count = 0,
  required = false, save, onSaved = () => {}, render = null, undo = false, win = doc.defaultView }) {
  let saved = String(value || ''), open = false, busy = false, timer = 0;
  const note = doc.createElement('p'); note.className = 'field-note'; note.hidden = true; node.after(note);
  node.classList.add('field');
  node.setAttribute('role', 'textbox'); node.setAttribute('aria-label', label);
  if (multiline) node.setAttribute('aria-multiline', 'true');
  node.tabIndex = 0;

  const say = (text, kind) => {
    if (timer) { (win || globalThis).clearTimeout(timer); timer = 0; }
    note.textContent = text; note.hidden = !text; note.className = 'field-note' + (kind ? ' ' + kind : '');
    if (kind === 'err') note.setAttribute('role', 'alert'); else if (kind === 'ok' || kind === 'kept') note.setAttribute('role', 'status'); else note.removeAttribute('role');
    if (kind === 'ok') timer = (win || globalThis).setTimeout(() => { note.hidden = true; timer = 0; }, SAVED_MS);
  };
  const rest = () => {
    const t = saved || auto;
    node.classList.toggle('quiet', !t);
    if (t && render) node.replaceChildren(render(t)); else node.textContent = t || empty;
  };
  const read = () => cleanText(node.innerText ?? node.textContent, { multiline, max });
  const close = () => { open = false; node.removeAttribute('contenteditable'); node.removeAttribute('data-placeholder'); rest(); };
  const selectAll = () => {
    const sel = doc.getSelection && doc.getSelection(); if (!sel || !doc.createRange) return;
    const r = doc.createRange(); r.selectNodeContents(node); sel.removeAllRanges(); sel.addRange(r);
  };
  const begin = () => {
    if (open) return;
    open = true; say('');
    node.classList.remove('quiet');
    node.textContent = saved;   // automatic text never becomes theirs by accident: it opens empty, with it as the placeholder
    if (auto) node.setAttribute('data-placeholder', auto);
    node.setAttribute('contenteditable', 'plaintext-only');
    node.focus(); selectAll();
  };
  const cancel = () => { if (!open) return; say(''); close(); };
  const commit = async () => {
    if (!open || busy) return;
    const t = read();
    if (t === saved) { say(''); close(); return; }
    if (required && !t) { cancel(); return; }
    busy = true; say('');
    try { await save(t); } catch { busy = false; say(FAILED, 'err'); return; }   // the text stays, the field stays open
    const before = saved;
    busy = false; saved = t; close(); onSaved(t);
    if (undo) offerUndo(before); else say('Saved', 'ok');
  };
  // undo: the one field whose save can be taken back (the instructions). `Saved · Undo` stays until the next edit.
  const offerUndo = before => {
    say('Saved · ', 'kept');
    const b = doc.createElement('button'); b.type = 'button'; b.className = 'undo'; b.textContent = 'Undo';
    b.setAttribute('aria-label', 'Undo: put back the ' + label.toLowerCase() + ' as they were');
    b.addEventListener('click', async () => {
      if (busy) return; busy = true;
      try { await save(before); } catch { busy = false; say(FAILED, 'err'); return; }
      busy = false; saved = before; rest(); say(''); onSaved(before);
    });
    note.append(b);
  };

  node.addEventListener('click', () => begin());
  node.addEventListener('keydown', e => {
    if (e.isComposing) return;
    if (!open) { if (e.key === 'Enter') { e.preventDefault(); begin(); } return; }
    if (e.key === 'Escape') { e.preventDefault(); cancel(); }
    else if (e.key === 'Enter' && (!multiline ? true : (e.metaKey || e.ctrlKey))) { e.preventDefault(); return commit(); }
  });
  node.addEventListener('input', () => {
    if (!open || !count || !max) return;
    const n = (node.innerText ?? node.textContent).length;
    if (!busy && note.className.indexOf('err') < 0) say(n > count ? `${Math.min(n, max)} / ${max}` : '');
  });
  node.addEventListener('blur', () => commit());
  rest();
  return {
    get value() { return saved; },
    get open() { return open; },
    /* New text from elsewhere (a Sketcher turn, a rename). Never while they are typing. */
    set(next = {}) { if ('value' in next) saved = String(next.value || ''); if ('auto' in next) auto = String(next.auto || ''); if ('empty' in next) empty = next.empty; if (!open) rest(); },
  };
}
