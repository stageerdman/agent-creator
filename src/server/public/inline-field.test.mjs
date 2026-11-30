import { test } from 'node:test';
import assert from 'node:assert/strict';
import { inlineField, cleanText, FAILED } from './inline-field.js';

/* A small DOM, just enough for one field and its note. */
export function tinyDoc() {
  class Node {
    constructor(tag) { this.tagName = tag; this.children = []; this.parent = null; this.attrs = {}; this._text = ''; this.hidden = false; this.listeners = {}; this.tabIndex = -1;
      const cls = new Set(); this._cls = cls; this.classList = { add: (...c) => c.forEach(x => cls.add(x)), remove: (...c) => c.forEach(x => cls.delete(x)), contains: c => cls.has(c), toggle: (c, on) => (on ?? !cls.has(c)) ? cls.add(c) : cls.delete(c) }; }
    get className() { return [...this._cls].join(' '); } set className(v) { this._cls.clear(); String(v).split(/\s+/).filter(Boolean).forEach(c => this._cls.add(c)); }
    get textContent() { return this._text + this.children.map(c => c.textContent).join(''); } set textContent(v) { this.children = []; this._text = String(v); }
    append(...c) { for (const x of c) { const n = typeof x === 'string' ? Object.assign(new Node('#text'), { _text: x }) : x; n.parent = this; this.children.push(n); } }
    replaceChildren(...c) { this.textContent = ''; this.append(...c); }
    after(n) { const p = this.parent; n.parent = p; p.children.splice(p.children.indexOf(this) + 1, 0, n); }
    get nextSibling() { const p = this.parent; return p.children[p.children.indexOf(this) + 1] || null; }
    setAttribute(k, v) { this.attrs[k] = String(v); } getAttribute(k) { return this.attrs[k] ?? null; } removeAttribute(k) { delete this.attrs[k]; } hasAttribute(k) { return k in this.attrs; }
    addEventListener(t, fn) { (this.listeners[t] ||= []).push(fn); }
    fire(t, e = {}) { return Promise.all((this.listeners[t] || []).map(fn => fn({ key: '', preventDefault() {}, ...e }))); }
    focus() { doc.activeElement = this; }
  }
  const timers = [];
  const doc = { activeElement: null, createElement: t => new Node(t), body: new Node('body'),
    defaultView: { setTimeout: fn => timers.push(fn), clearTimeout() {} }, timers };
  return doc;
}
const field = (doc, opts = {}) => { const node = doc.createElement('h1'); doc.body.append(node); const f = inlineField({ doc, node, label: 'Name', value: 'Mira', ...opts }); return { node, f, note: node.nextSibling }; };
const type = (node, text) => { node.textContent = text; return node.fire('input'); };

test('undo: the instructions save shows Saved · Undo, and Undo puts the old text back', async () => {
  const doc = tinyDoc(), saves = [];
  const { node, f, note } = field(doc, { label: 'Instructions', value: 'Be brief.', multiline: true, undo: true, save: async t => { saves.push(t); } });
  await node.fire('click'); await type(node, 'Be warm.'); await node.fire('keydown', { key: 'Enter', metaKey: true });
  assert.equal(f.value, 'Be warm.'); assert.equal(note.textContent, 'Saved · Undo'); assert.equal(note.getAttribute('role'), 'status');
  assert.equal(doc.timers.length, 0, 'it stays until the next edit');
  const undo = note.children.find(c => c.tagName === 'button');
  assert.match(undo.getAttribute('aria-label'), /instructions/);
  await undo.fire('click');
  assert.deepEqual(saves, ['Be warm.', 'Be brief.']); assert.equal(f.value, 'Be brief.'); assert.equal(node.textContent, 'Be brief.'); assert.ok(note.hidden);
});

test('cleanText: one line, trimmed, cut at max; multi-line keeps its breaks', () => {
  assert.equal(cleanText('  Clara\nB  '), 'Clara B');
  assert.equal(cleanText('abcdef', { max: 3 }), 'abc');
  assert.equal(cleanText('a\nb\n\n', { multiline: true }), 'a\nb');
});

test('at rest it is the text, a named textbox; click opens it in place, Enter saves, Saved shows then goes', async () => {
  const doc = tinyDoc(), saves = [];
  const { node, f, note } = field(doc, { save: async t => { saves.push(t); }, onSaved: t => { doc.title = t; } });
  assert.equal(node.textContent, 'Mira');
  assert.equal(node.getAttribute('role'), 'textbox'); assert.equal(node.getAttribute('aria-label'), 'Name'); assert.equal(node.tabIndex, 0);
  assert.ok(!node.hasAttribute('contenteditable') && note.hidden, 'nothing new at rest');
  await node.fire('click'); assert.ok(node.hasAttribute('contenteditable')); assert.equal(doc.activeElement, node);
  await type(node, 'Clara'); await node.fire('keydown', { key: 'Enter' });
  assert.deepEqual(saves, ['Clara']); assert.equal(f.value, 'Clara'); assert.equal(doc.title, 'Clara');
  assert.ok(!node.hasAttribute('contenteditable'));
  assert.equal(note.textContent, 'Saved'); assert.equal(note.getAttribute('role'), 'status'); assert.ok(!note.hidden);
  doc.timers.at(-1)(); assert.ok(note.hidden, 'gone after 1.2 s');
  await node.fire('blur'); assert.equal(saves.length, 1, 'blur after a save does nothing');
});

test('Esc puts the old text back and never saves; an empty required name never saves', async () => {
  const doc = tinyDoc(), saves = [];
  const { node } = field(doc, { required: true, save: async t => { saves.push(t); } });
  await node.fire('keydown', { key: 'Enter' }); await type(node, 'Oops'); await node.fire('keydown', { key: 'Escape' });
  assert.equal(node.textContent, 'Mira'); assert.ok(!node.hasAttribute('contenteditable'));
  await node.fire('click'); await type(node, '   '); await node.fire('blur');
  assert.equal(node.textContent, 'Mira'); assert.deepEqual(saves, []);
});

test('a failed save keeps the text and the field open with an alert; Enter tries again', async () => {
  const doc = tinyDoc(); let fail = true;
  const { node, note } = field(doc, { save: async () => { if (fail) throw new Error('down'); } });
  await node.fire('click'); await type(node, 'Clara'); await node.fire('blur');
  assert.equal(node.textContent, 'Clara'); assert.ok(node.hasAttribute('contenteditable'));
  assert.equal(note.textContent, FAILED); assert.equal(note.getAttribute('role'), 'alert');
  fail = false; await node.fire('keydown', { key: 'Enter' });
  assert.equal(note.textContent, 'Saved'); assert.equal(node.textContent, 'Clara');
});

test('automatic text: shown at rest, opens empty with it as placeholder; clearing brings it back; nothing → the quiet invite', async () => {
  const doc = tinyDoc(), saves = [];
  const { node, f } = field(doc, { label: 'Description', value: '', auto: 'Reads tax law.', empty: 'Add a line about Mira', save: async t => { saves.push(t); } });
  assert.equal(node.textContent, 'Reads tax law.'); assert.ok(!node.classList.contains('quiet'));
  await node.fire('click'); assert.equal(node.textContent, ''); assert.equal(node.getAttribute('data-placeholder'), 'Reads tax law.');
  await type(node, 'Mine.'); await node.fire('blur'); assert.equal(node.textContent, 'Mine.');
  await node.fire('click'); assert.equal(node.textContent, 'Mine.'); await type(node, ''); await node.fire('blur');
  assert.deepEqual(saves, ['Mine.', '']); assert.equal(node.textContent, 'Reads tax law.', 'cleared → the automatic line');
  f.set({ auto: '' }); assert.equal(node.textContent, 'Add a line about Mira'); assert.ok(node.classList.contains('quiet'));
});

test('multi-line: Enter is a new line, ⌘Enter saves; the counter shows only past its mark', async () => {
  const doc = tinyDoc(), saves = [];
  const { node, note } = field(doc, { multiline: true, max: 10, count: 5, save: async t => { saves.push(t); } });
  assert.equal(node.getAttribute('aria-multiline'), 'true');
  await node.fire('click'); await type(node, 'abc'); assert.ok(note.hidden);
  await node.fire('keydown', { key: 'Enter' }); assert.deepEqual(saves, []);
  await type(node, 'abcdefg'); assert.equal(note.textContent, '7 / 10');
  await node.fire('keydown', { key: 'Enter', metaKey: true }); assert.deepEqual(saves, ['abcdefg']);
});
