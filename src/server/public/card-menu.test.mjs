// Home's right-click menu on an agent card: one item, Delete, which opens the one delete sheet.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { tinyDoc } from './tiny-dom.test-helper.mjs';
import { mountCardMenu } from './card-menu.js';

function setup({ W = 800, H = 600 } = {}) {
  const doc = tinyDoc(), picked = [];
  const win = { innerWidth: W, innerHeight: H, listeners: {},
    addEventListener(t, f) { (this.listeners[t] ||= []).push(f); }, removeEventListener(t, f) { this.listeners[t] = (this.listeners[t] || []).filter(x => x !== f); },
    fire(t) { for (const f of [...(this.listeners[t] || [])]) f({ type: t }); } };
  const list = doc.createElement('nav'), ol = doc.createElement('ol');
  const cards = ['a', 'b'].map(id => { const li = doc.createElement('li'), a = doc.createElement('a'); a.className = 'row'; a.attrs['data-id'] = id;
    const name = doc.createElement('span'); name.className = 'name'; a.append(name); li.append(a); ol.append(li); return a; });
  list.append(ol); doc.body.append(list);
  const m = mountCardMenu({ doc, win, list, onDelete: c => picked.push(c) });
  const right = (target, x = 100, y = 120) => list.dispatch('contextmenu', { target, clientX: x, clientY: y });
  const press = target => { for (const f of [...(doc.listeners.pointerdown || [])]) f({ target }); };
  return { doc, win, list, cards, m, picked, right, press };
}

test('right-click a card: one menu, one item, Delete, focused; the card stays tinted', () => {
  const { doc, cards, right } = setup();
  const e = right(cards[0].children[0]);   // on the name inside the card
  assert.equal(e.defaultPrevented, true, 'no browser menu');
  const menus = doc.querySelectorAll('[role="menu"]');
  assert.equal(menus.length, 1);
  assert.deepEqual(menus[0].querySelectorAll('[role="menuitem"]').map(b => b.textContent), ['Delete']);
  assert.equal(doc.activeElement.textContent, 'Delete');
  assert.equal(cards[0].classList.contains('held'), true);
  assert.equal(menus[0].style.left, '100px'); assert.equal(menus[0].style.top, '120px');
});

test('right-click outside a card: no menu, the page keeps its own', () => {
  const { doc, list, right } = setup();
  const e = right(list);
  assert.notEqual(e.defaultPrevented, true);
  assert.equal(doc.querySelector('.menu'), null);
});

test('Delete hands that card on and closes the menu', () => {
  const { doc, cards, right, picked } = setup();
  right(cards[1]);
  doc.querySelector('[role="menuitem"]').click();
  assert.deepEqual(picked, [cards[1]]);
  assert.equal(doc.querySelector('.menu'), null);
  assert.equal(cards[1].classList.contains('held'), false);
});

test('Esc closes it and gives focus back to the card; nothing is deleted', () => {
  const { doc, cards, right, picked } = setup();
  right(cards[0]); doc.key('Escape');
  assert.equal(doc.querySelector('.menu'), null);
  assert.equal(doc.activeElement, cards[0]);
  assert.deepEqual(picked, []);
});

test('a press elsewhere, scrolling, or the window losing focus closes it; a press on the menu does not', () => {
  const { doc, win, list, cards, right, press, picked } = setup();
  right(cards[0]); press(doc.querySelector('[role="menuitem"]'));
  assert.ok(doc.querySelector('.menu'), 'pressing the item itself keeps it open for the click');
  press(list);
  assert.equal(doc.querySelector('.menu'), null);
  right(cards[0]); list.dispatch('scroll'); assert.equal(doc.querySelector('.menu'), null);
  right(cards[0]); win.fire('blur'); assert.equal(doc.querySelector('.menu'), null);
  assert.deepEqual(picked, []);
  assert.deepEqual(doc.listeners.pointerdown, [], 'no listener left behind');
  assert.deepEqual(doc.listeners.keydown, []);
});

test('a second right-click moves the one menu to the new card', () => {
  const { doc, cards, right } = setup();
  right(cards[0]); right(cards[1], 50, 60);
  assert.equal(doc.querySelectorAll('.menu').length, 1);
  assert.equal(cards[0].classList.contains('held'), false);
  assert.equal(cards[1].classList.contains('held'), true);
});

test('near the window edge it flips to stay inside', () => {
  const { doc, cards, right } = setup({ W: 300, H: 200 });
  const menu0 = () => doc.querySelector('.menu');
  // tinyDoc has no layout: give the menu a size the moment it is placed.
  const append = doc.body.append.bind(doc.body);
  doc.body.append = n => { n.offsetWidth = 150; n.offsetHeight = 30; append(n); };
  right(cards[0], 250, 190);
  assert.equal(menu0().style.left, '100px'); assert.equal(menu0().style.top, '160px');
});

test('the menu key (no pointer place) opens it at the card', () => {
  const { doc, cards, right } = setup();
  cards[0].getBoundingClientRect = () => ({ left: 40, top: 200, height: 68 });
  right(cards[0], 0, 0);
  assert.equal(doc.querySelector('.menu').style.left, '64px'); assert.equal(doc.querySelector('.menu').style.top, '234px');
});

test('with onNewIcon: New icon first and focused, then Delete; Up and Down move between them', () => {
  const doc = tinyDoc(), list = doc.createElement('nav'), card = doc.createElement('a'); card.className = 'row';
  list.append(card); doc.body.append(list);
  const win = { addEventListener() {}, removeEventListener() {} }, iconed = [], deleted = [];
  mountCardMenu({ doc, win, list, onDelete: c => deleted.push(c), onNewIcon: c => iconed.push(c) });
  list.dispatch('contextmenu', { target: card, clientX: 10, clientY: 10 });
  const items = doc.querySelectorAll('[role="menuitem"]');
  assert.deepEqual(items.map(b => b.textContent), ['New icon', 'Delete']);
  assert.equal(doc.activeElement, items[0]);
  doc.key('ArrowDown'); assert.equal(doc.activeElement, items[1]);
  doc.key('ArrowDown'); assert.equal(doc.activeElement, items[0], 'wraps');
  doc.key('ArrowUp'); assert.equal(doc.activeElement, items[1]);
  items[0].click();
  assert.deepEqual(iconed, [card]); assert.deepEqual(deleted, []);
  assert.equal(doc.querySelector('.menu'), null);
});

test('Home: the menu is mounted on the list (never in demo), Delete opens the one sheet, the card leaves softly', () => {
  const HOME = readFileSync(new URL('./agent-home.html', import.meta.url), 'utf8');
  assert.match(HOME, /if \(demo != null \|\| failed\) return;\s+mountCardMenu\(\{ list: \$\('#list'\), onDelete: askDelete, onNewIcon: newIcon \}\);/);
  assert.match(HOME, /sheet = openDeleteSheet\(\{/);
  assert.doesNotMatch(HOME, /method: 'DELETE'/, 'the delete call lives only in delete-agent.js');
  assert.match(HOME, /onDeleted: \(\) => \{ sheet = null; \$\('#q'\)\.focus\(\); leave\(r\); \}/);
  assert.match(HOME, /\.list li\.leaving \{[^}]*transition: height 220ms/);
  assert.match(HOME, /prefers-reduced-motion: reduce\) \{[\s\S]*?\.list li\.leaving \{ transition: none; \}/);
  assert.match(readFileSync(new URL('../app.mjs', import.meta.url), 'utf8'), /"card-menu"/, 'the module is served');
});
