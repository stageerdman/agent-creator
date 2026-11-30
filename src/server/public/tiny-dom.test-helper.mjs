/* A tiny DOM for the full-UX tests: elements, classes, attributes, events and simple selectors
 * (tag, .class, #id, [attr], [attr="v"], joined by spaces). Not a test file itself. */
class El {
  constructor(tag, doc) { this.tagName = String(tag).toUpperCase(); this.ownerDocument = doc; this.children = []; this.parentNode = null; this.attrs = {}; this.style = {}; this.listeners = {}; this._text = ''; this.hidden = false; this.value = '';
    const self = this;
    this.classList = { add: (...c) => { for (const x of c) if (!self.classes.includes(x)) self.classes.push(x); }, remove: (...c) => { self.classes = self.classes.filter(x => !c.includes(x)); },
      contains: c => self.classes.includes(c), toggle: (c, on) => { const want = on === undefined ? !self.classes.includes(c) : on; if (want) self.classList.add(c); else self.classList.remove(c); return want; } };
    this.classes = []; }
  get className() { return this.classes.join(' '); } set className(v) { this.classes = String(v).split(/\s+/).filter(Boolean); }
  get id() { return this.attrs.id || ''; } set id(v) { this.attrs.id = v; }
  get textContent() { return this.tagName === '#TEXT' ? this._text : this._text + this.children.map(c => c.textContent).join(''); }
  set textContent(v) { this.children = []; this._text = String(v); }
  setAttribute(k, v) { this.attrs[k] = String(v); } getAttribute(k) { return k in this.attrs ? this.attrs[k] : null; } removeAttribute(k) { delete this.attrs[k]; }
  append(...n) { for (const c of n) { const x = typeof c === 'string' ? this.ownerDocument.createTextNode(c) : c; if (x.parentNode) x.remove(); x.parentNode = this; this.children.push(x); } }
  prepend(...n) { const old = this.children.filter(c => !n.includes(c)); this.children = []; this.append(...n); this.children.push(...old); }
  replaceChildren(...n) { for (const c of this.children) c.parentNode = null; this.children = []; this._text = ''; this.append(...n); }
  remove() { if (this.parentNode) { this.parentNode.children = this.parentNode.children.filter(c => c !== this); this.parentNode = null; } }
  after(...n) { const p = this.parentNode; if (!p) return; const i = p.children.indexOf(this); for (const c of n) { if (c.parentNode) c.remove(); c.parentNode = p; } p.children.splice(i + 1, 0, ...n); }
  before(...n) { const p = this.parentNode; if (!p) return; const i = p.children.indexOf(this); for (const c of n) { if (c.parentNode) c.remove(); c.parentNode = p; } p.children.splice(i, 0, ...n); }
  addEventListener(t, f) { (this.listeners[t] ||= []).push(f); } removeEventListener(t, f) { this.listeners[t] = (this.listeners[t] || []).filter(x => x !== f); }
  dispatch(t, extra = {}) { const e = { type: t, target: this, key: extra.key, preventDefault() { this.defaultPrevented = true; }, stopPropagation() {}, ...extra }; for (const f of this.listeners[t] || []) f(e); return e; }
  click() { return this.dispatch('click'); }
  focus() { this.ownerDocument.activeElement = this; }
  getContext() { return null; }
  get all() { return this.children.flatMap(c => [c, ...c.all]); }
  matches(sel) { return matchCompound(this, sel); }
  querySelectorAll(sel) { return this.all.filter(e => e.tagName !== '#TEXT' && matchSel(e, sel, this)); }
  querySelector(sel) { return this.querySelectorAll(sel)[0] || null; }
  closest(sel) { let e = this; while (e && e.tagName) { if (e.matches(sel)) return e; e = e.parentNode; } return null; }
}
const matchCompound = (e, s) => {
  if (!e || e.tagName === '#TEXT' || !e.attrs) return false;
  const parts = s.match(/^[a-z0-9*-]+|\.[\w-]+|#[\w-]+|\[[^\]]+\]/gi) || [];
  return parts.every(p => {
    if (p[0] === '.') return e.classes.includes(p.slice(1));
    if (p[0] === '#') return e.id === p.slice(1);
    if (p[0] === '[') { const m = p.slice(1, -1).match(/^([\w-]+)(?:="?([^"]*)"?)?$/); return m[2] === undefined ? m[1] in e.attrs : e.attrs[m[1]] === m[2]; }
    return p === '*' || e.tagName === p.toUpperCase();
  });
};
const matchSel = (e, sel, root) => sel.split(',').some(one => {
  const chain = one.trim().split(/\s+/);
  if (!matchCompound(e, chain[chain.length - 1])) return false;
  let i = chain.length - 2, p = e.parentNode;
  while (i >= 0 && p && p !== root.parentNode) { if (matchCompound(p, chain[i])) i--; p = p.parentNode; }
  return i < 0;
});
export function tinyDoc() {
  const doc = { activeElement: null, listeners: {} };
  doc.createElement = t => new El(t, doc);
  doc.createTextNode = t => { const n = new El('#text', doc); n._text = String(t); return n; };
  doc.body = doc.createElement('body');
  doc.querySelector = s => doc.body.querySelector(s); doc.querySelectorAll = s => doc.body.querySelectorAll(s);
  doc.getElementById = id => doc.body.querySelector('#' + id);
  doc.addEventListener = (t, f) => { (doc.listeners[t] ||= []).push(f); };
  doc.removeEventListener = (t, f) => { doc.listeners[t] = (doc.listeners[t] || []).filter(x => x !== f); };
  doc.key = key => { const e = { key, preventDefault() {} }; for (const f of [...(doc.listeners.keydown || [])]) f(e); };
  return doc;
}
