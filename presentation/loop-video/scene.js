// The 30 s loop, as a pure function of time.
// Two real pages of the app (served without their boot script by serve.mjs) sit in iframes; this file
// sets their DOM, draws the fireflies and the face with the app's own maths, and moves a camera.
// window.renderAt(t) puts the whole scene at t seconds (0 <= t < 30). Any t, any order: nothing here
// depends on the frame before, so a renderer can jump straight to a frame.
import { flash, topicColor, makeLook, layoutOf } from '/fireflies-dna.js';
import { FLY, hash, rng, inOutQuad, outQuad } from '/firefly-orbit.js';
import { wanderAt, flightAt, flyerAlpha, FLY_MS, EMPTY } from '/creation-screen.js';
import { buildCard, buildCardView } from '/build-card.js';
import { capabilityView, capabilityNodes } from '/capability-view.js';

const W = 1440, H = 810, LOOP = 30, TAU = Math.PI * 2;
const NAME = 'Ines Duarte';
const DESC = 'Negotiation coach. Calm, slow to answer, never names a number first.';
const Q1 = 'She coaches negotiation. Make her someone I can ask before a deal.';
const A1 = 'I’ve sketched **Ines Duarte**: calm, slow to answer, never names a number first.';
const Q2 = 'They want my number first. Do I give it?';
const A2 = 'Not yet. Ask what their budget is built on. The first number sets the room, so let it be theirs.';
const PASSAGE = '…whoever says the first number has drawn the map the rest of you will walk on…';
const CITE = 'workshops/lisbon-workshop-2019.txt';
const CAPS = {
  good: [{ text: 'Getting the other side to name the first number', from: ['workshops/lisbon-workshop-2019.txt'] }],
  medium: [{ text: 'Salary talks', from: ['notes/salary-calls.md'] }],
  notTrained: [{ text: 'Legal contract terms', from: [] }],
};

/* ---------- small maths ---------- */
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, k) => a + (b - a) * k;
const seg = (t, a, b) => clamp((t - a) / (b - a));
const ease = x => (x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);   // in-out cubic
const fade = (t, a, b, f = .3) => Math.min(seg(t, a, a + f), 1 - seg(t, b - f, b));   // 0 -> 1 -> 0
const plural = n => `${n} ${n === 1 ? 'file' : 'files'}`;
const typed = (text, t, a, b) => text.slice(0, Math.round(text.length * seg(t, a, b)));
/* The app's word-lit: two glows peaking at 12% of 1020 ms, then gone. */
function wordLit(dt) {
  if (dt < 0 || dt > 1.02) return 'none';
  const p = dt / 1.02, k = p < .12 ? p / .12 : 1 - (p - .12) / .88;
  return `0 0 6px rgba(216,242,106,${(.55 * k).toFixed(3)}), 0 0 18px rgba(216,242,106,${(.22 * k).toFixed(3)})`;
}
/* Markdown with **bold**, cut after n visible characters. */
function mdHTML(src, n) {
  let out = '', bold = false, seen = 0;
  const esc = c => (c === '<' ? '&lt;' : c === '>' ? '&gt;' : c === '&' ? '&amp;' : c);
  for (let i = 0; i < src.length && seen < n; i++) {
    if (src.startsWith('**', i)) { out += bold ? '</strong>' : '<strong>'; bold = !bold; i++; continue; }
    out += esc(src[i]); seen++;
  }
  return out + (bold ? '</strong>' : '');
}
const visibleLen = src => src.replace(/\*\*/g, '').length;

/* ---------- sprites: the logo's own radial dot (fireflies-dna.js spriteOf) ---------- */
const sprites = new Map();
function spriteOf(hex) {
  let s = sprites.get(hex); if (s) return s;
  const n = parseInt(hex.slice(1), 16), R = n >> 16, G = (n >> 8) & 255, B = n & 255, rgb = `${R},${G},${B}`;
  const core = `rgb(${R + (255 - R) * .7 | 0},${G + (255 - G) * .7 | 0},${B + (255 - B) * .7 | 0})`;
  s = document.createElement('canvas'); s.width = s.height = 128; const g = s.getContext('2d');
  const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, core); gr.addColorStop(.18, `rgba(${rgb},.9)`); gr.addColorStop(.42, `rgba(${rgb},.28)`); gr.addColorStop(1, `rgba(${rgb},0)`);
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128); sprites.set(hex, s); return s;
}
const sprite = (ctx, img, x, y, d, a) => { if (a <= 0.003 || d <= 0) return; ctx.globalAlpha = Math.min(1, a); ctx.drawImage(img, x - d / 2, y - d / 2, d, d); };
const solid = (ctx, x, y, r, a) => { if (a <= 0.003) return; ctx.globalAlpha = Math.min(1, a); ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); };

/* ---------- the face: the logo formula (createDna), 24 dots in 4 topics, the agent's own look ---------- */
const LOOK = makeLook(NAME);
const FACE = (() => {
  const r = rng(hash('loop:face')), dots = [];
  for (let i = 0; i < 24; i++) dots.push({ slot: i, fill: .3 + .7 * r(), topic: i % 4 });
  const L = layoutOf(dots, LOOK);
  return dots.map((d, i) => {
    const p = L.pts.get(d), j = rng(hash('fly:face:' + i));
    return { ux: p.ux, uy: p.uy, r: p.r, scale: L.scale, color: topicColor(d.topic), topic: d.topic, seedA: j() * 6.28, seedB: j() * 6.28 };
  });
})();
const LAND = 17.0, ALL_FLASH = 17.35, END_FLASH = 28.45;
function faceFlash(t, topic) {
  let b = Math.max(flash((t - ALL_FLASH) * 1000), flash((t - END_FLASH) * 1000));
  const first = 18.3 + topic * .21 * LOOK.period;   // each topic keeps its own beat, a little apart
  if (t > first - 1.1) { const n = Math.floor((t - first) / LOOK.period); for (const k of [n, n + 1]) if (k >= 0) b = Math.max(b, flash((t - first - k * LOOK.period) * 1000)); }
  if (t > END_FLASH - 1.2 && t < END_FLASH + 1.1) b = Math.max(b, flash((t - END_FLASH) * 1000));
  return b;
}
/* Dot i of the face at t, centred (cx, cy), size css px. */
function faceDot(i, t, cx, cy, size) {
  const d = FACE[i], k = size / 56, age = t - LAND;
  const m = age < .3 ? 1.25 - .25 * outQuad(clamp(age / .3)) : 1;
  const ux = d.ux * m + Math.sin(t / 8 * TAU + d.seedA) * 1.5, uy = d.uy * m + Math.cos(t / 8 * TAU + d.seedB) * 1.5;
  const b = faceFlash(t, d.topic), appear = clamp(age / .15);
  return { x: cx + ux * d.scale * k, y: cy + uy * d.scale * k, d: 2 * d.r * (1 + .3 * b) * k, a: (.45 + .55 * b) * appear, img: spriteOf(d.color) };
}

/* ---------- the drifters: 24 calm field dots, periodic in 30 s so the loop has no seam ---------- */
const DRIFT = (() => {
  const r = rng(hash('loop:drift')), out = [];
  for (let i = 0; i < 24; i++) {
    const col = i % 6, row = Math.floor(i / 6);
    out.push({
      bx: 150 + col * 228 + (r() - .5) * 140, by: 140 + row * 175 + (r() - .5) * 110,
      ax1: 26 + r() * 40, px1: r() * TAU, ay1: 18 + r() * 30, py1: r() * TAU,
      ax2: 8 + r() * 14, px2: r() * TAU, ay2: 6 + r() * 12, py2: r() * TAU, k1: r() < .5 ? 1 : -1,
    });
  }
  return out;
})();
function driftAt(i, t) {
  const d = DRIFT[i], w = TAU * t / LOOP;
  return { x: d.bx + d.ax1 * Math.sin(d.k1 * w + d.px1) + d.ax2 * Math.sin(2 * w + d.px2), y: d.by + d.ay1 * Math.sin(d.k1 * w + d.py1) + d.ay2 * Math.cos(3 * w + d.py2) };
}

/* ---------- the 412 files' fireflies ---------- */
const SPILL = 1.7, LEAVE_A = 6.75, LEAVE_B = 9.35, LEAVE_DUR = .9, CLOCK0 = 60000;
const AREA = { w: 1060, h: 810 };          // the field beside the menu (the menu is in from 5.3 s)
const AREA_WIDE = { w: 1440, h: 810 };     // the whole field before the menu comes in (shot 1 is wide)
const areaAt = t => (t < 5.3 ? AREA_WIDE : AREA);
const DROP = { x: 720, y: 400 };            // where the folder is dropped: the middle of the field
const SECTIONS = ['system-prompt', 'knowledge', 'skills'];
const FLIES = (() => {
  const r = rng(hash('loop:flies')), cats = [];
  for (let i = 0; i < 3; i++) cats.push('system-prompt');
  for (let i = 0; i < 388; i++) cats.push('knowledge');
  for (let i = 0; i < 6; i++) cats.push('skills');
  for (let i = 0; i < 15; i++) cats.push(null);
  for (let i = cats.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [cats[i], cats[j]] = [cats[j], cats[i]]; }
  const flies = cats.map((sec, i) => {
    const a = r() * TAU, rr = Math.sqrt(r());
    return { id: 'f' + i, sec, delay: .4 * Math.pow(r(), 1.4), tan: { x: Math.cos(a), y: Math.sin(a) }, jx: (r() - .5) * 14, jy: (r() - .5) * 10,
      ox: rr * Math.cos(r() * TAU), oy: rr * Math.sin(r() * TAU), lt: r() * TAU, sway: r() * TAU };
  });
  const linked = flies.filter(f => f.sec);
  const order = linked.map(f => ({ f, k: r() })).sort((a, b) => a.k - b.k);
  order.forEach(({ f }, n) => { f.leave = LEAVE_A + (LEAVE_B - LEAVE_A) * n / (order.length - 1); });
  const span = { 'system-prompt': [13.0, 13.5], knowledge: [13.5, 16.0], skills: [16.0, 16.2] };
  for (const sec of SECTIONS) {
    const mine = linked.filter(f => f.sec === sec), [a, b] = span[sec];
    mine.forEach((f, n) => { f.kindle = a + (b - a) * (n + .5) / mine.length; });
  }
  return flies;
})();
const COUNT = Object.fromEntries(SECTIONS.map(s => [s, FLIES.filter(f => f.sec === s).length]));
const KINDLE_END = Object.fromEntries(SECTIONS.map(s => [s, Math.max(...FLIES.filter(f => f.sec === s).map(f => f.kindle))]));
let ROOST = null;   // section -> { x, y }, measured once from the real menu
const roostOf = f => { const c = ROOST[f.sec], big = f.sec === 'knowledge'; return { x: c.x - (big ? 34 : 0) + f.ox * (big ? 58 : 9), y: c.y + f.oy * (big ? 16 : 6) }; };
const dotR = f => (f.sec === 'knowledge' ? 1.25 : 1.8);

function drawFlies(ctx, t) {
  const T = CLOCK0 + t * 1000;
  for (const f of FLIES) {
    const born = SPILL + f.delay;
    if (t < born) continue;
    // 1. spilling out of the dropped folder to its own wander spot (FLY_MS, the flight's cubic)
    if (t < born + FLY_MS / 1000) {
      const u = (t - born) / (FLY_MS / 1000), from = { x: DROP.x + f.jx, y: DROP.y + f.jy };
      const p = flightAt(from, f.tan, wanderAt(f.id, T, areaAt(t)), u), k = seg(u, .85, 1);
      ctx.globalCompositeOperation = 'lighter'; sprite(ctx, spriteOf(FLY), p.x, p.y, 4 * 4.5, flyerAlpha(u) * (1 - k));
      ctx.globalCompositeOperation = 'source-over'; solid(ctx, p.x, p.y, 1.8, .32 * k);
      continue;
    }
    // 2. wandering the field, dim (unsorted files stay here)
    if (!f.sec || t < f.leave) {
      const p = wanderAt(f.id, T, areaAt(t));
      ctx.globalCompositeOperation = 'source-over'; solid(ctx, p.x, p.y, 1.8, .32 + p.glow);
      continue;
    }
    // 3. leaving for its section's roost on the menu
    const to = roostOf(f), sway = { x: Math.sin(t * .9 + f.sway) * 1.2, y: Math.cos(t * .7 + f.sway) * 1.2 };
    to.x += sway.x; to.y += sway.y;
    if (t < f.leave + LEAVE_DUR) {
      const u = (t - f.leave) / LEAVE_DUR, from = wanderAt(f.id, CLOCK0 + f.leave * 1000, AREA);
      const p = flightAt(from, { x: .35, y: -.94 }, to, u), k = seg(u, .8, 1);
      ctx.globalCompositeOperation = 'lighter'; sprite(ctx, spriteOf(FLY), p.x, p.y, 4 * 4.5, .8 * (1 - k));
      ctx.globalCompositeOperation = 'source-over'; solid(ctx, p.x, p.y, 1.8, .32 * k + .4 * k * (1 - k));
      continue;
    }
    // 4. at the roost: dim until the build writes it, then lit (dotLook 'processed': .9 with a halo)
    const dk = t - f.kindle;
    if (dk < 0) { ctx.globalCompositeOperation = 'source-over'; solid(ctx, to.x, to.y, dotR(f), .32); continue; }
    const b = flash(dk * 1000), big = f.sec === 'knowledge';
    const halo = big ? .04 : .3;   // 388 halos add up: keep the cluster a glow, not a blob
    ctx.globalCompositeOperation = 'lighter'; sprite(ctx, spriteOf(FLY), to.x, to.y, (big ? 9 : 12) * (1 + .6 * b), halo + .4 * b);
    ctx.globalCompositeOperation = 'source-over'; solid(ctx, to.x, to.y, dotR(f), big ? .75 : .9);
  }
  ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
}

/* ---------- the camera ---------- */
const camAt = (cx, cy, s) => ({ cx, cy, s });
const mix = (a, b, k) => ({ cx: lerp(a.cx, b.cx, k), cy: lerp(a.cy, b.cy, k), s: Math.exp(lerp(Math.log(a.s), Math.log(b.s), k)) });
function clampCam(c, h = H) {
  if (c.s < 1) return { ...c, cx: W / 2, cy: h / 2 };
  const hx = W / 2 / c.s, hy = H / 2 / c.s;
  return { s: c.s, cx: clamp(c.cx, hx, W - hx), cy: clamp(c.cy, hy, Math.max(hy, h - hy)) };
}
const toScreen = (c, x, y) => ({ x: W / 2 + (x - c.cx) * c.s, y: H / 2 + (y - c.cy) * c.s });
const camCSS = c => `translate(${(W / 2 - c.cx * c.s).toFixed(3)}px, ${(H / 2 - c.cy * c.s).toFixed(3)}px) scale(${c.s.toFixed(5)})`;
const centre = r => ({ x: r.left + r.width / 2, y: r.top + r.height / 2 });

/* ---------- the scene ---------- */
const $ = s => document.querySelector(s);
const frameA = $('#A'), frameB = $('#B'), fx = $('#fx'), cursor = $('#cursor'), folder = $('#folder'), title = $('#title'), end = $('#end');
const DPR = () => window.devicePixelRatio || 1;
let A, B;   // the two documents and the bits of them this scene drives

const KILL = `*, *::before, *::after { transition: none !important; animation: none !important; caret-color: transparent !important; }
  #home, #pick, #handle { display: none !important; }
  #sketcher-log { justify-content: flex-end; }
  .fake-focus { outline: none !important; border-color: rgba(216,242,106,.5) !important; }
  html, body { scrollbar-width: none; } ::-webkit-scrollbar { display: none; }`;
const SK_W = 360, SK_W4 = 480;   // the Sketcher's width; wider in the Build card macro (shot 4)
const loaded = f => new Promise(res => { if (f.contentDocument && f.contentDocument.readyState === 'complete' && f.contentDocument.body && f.contentDocument.body.children.length) res(); else f.addEventListener('load', () => res(), { once: true }); });

function setupA(doc) {
  doc.head.append(Object.assign(doc.createElement('style'), { textContent: KILL }));
  const q = s => doc.querySelector(s);
  const sk = q('#sketcher'); sk.removeAttribute('inert'); sk.style.width = SK_W + 'px';
  const log = q('#sketcher-log');
  const you = Object.assign(doc.createElement('div'), { className: 'you' });
  const reply = Object.assign(doc.createElement('div'), { className: 'sketcher md' });
  const replyP = doc.createElement('p'); reply.append(replyP);
  const sections = Object.fromEntries(SECTIONS.map(s => [s, q(`#menu section[data-section="${s}"]`)]));
  const lines = Object.fromEntries(SECTIONS.map(s => [s, sections[s].querySelector('p.line')]));
  const run = q('main > section.run');
  run.innerHTML = '<p class="run-line"><span class="run-words"></span></p><div class="run-time"><span class="run-fill"></span></div>';
  // Measure the roosts once, the menu showing with its name (the header's height depends on it).
  q('#name').textContent = NAME; doc.body.classList.add('split');
  for (const s of SECTIONS) lines[s].textContent = EMPTY;
  const roost = {};
  for (const s of SECTIONS) { const r = sections[s].querySelector('h2').getBoundingClientRect(); roost[s] = { x: 1380, y: r.top + r.height / 2 }; }
  // Where the offered Build card and its button sit (shot 4 frames them; the record that replaces it is smaller)
  // Shot 4 sets the Sketcher wider (SK_W4) so the card's lines don't wrap, so measure at that width.
  sk.style.width = SK_W4 + 'px';
  sk.hidden = false; sk.classList.add('open'); you.textContent = Q1; replyP.innerHTML = mdHTML(A1, 999); log.append(you, reply);
  const probe = buildCard({ doc, view: buildCardView({ instructions: 3, knowledge: 388, skills: 6, unused: 15, sec: 1500 }, NAME), onBuild() {} });
  log.append(probe.el);
  const cardRect = probe.el.getBoundingClientRect(), replyBottom = replyP.getBoundingClientRect().bottom;
  const cardAt = { ...centre(cardRect), top: cardRect.top, bottom: cardRect.bottom, textAbove: replyBottom };
  const btnAt = centre(probe.el.querySelector('button').getBoundingClientRect());
  probe.el.remove(); you.remove(); reply.remove(); sk.hidden = true; sk.classList.remove('open');
  sk.style.width = SK_W + 'px';
  doc.body.classList.remove('split'); q('#name').textContent = '';
  for (const s of SECTIONS) lines[s].textContent = '';
  ROOST = roost;
  return { doc, q, sk, log, you, reply, replyP, box: q('#sketcher-box'), name: q('#name'), sections, lines, run, cardAt, btnAt,
    words: run.querySelector('.run-words'), fill: run.querySelector('.run-fill'), sky: q('#sky'), card: null, cardKey: '', key: {} };
}

function setupB(doc) {
  doc.head.append(Object.assign(doc.createElement('style'), { textContent: KILL }));
  const q = s => doc.querySelector(s);
  q('#name').textContent = NAME; q('#desc').textContent = DESC;
  const logo = q('#logo'); logo.hidden = false;
  q('#views').hidden = false;
  const profile = q('#profile');
  profile.replaceChildren(...capabilityNodes(doc, capabilityView(CAPS, NAME)));
  const caps = [...profile.querySelectorAll('li')].map(li => {
    const text = [...li.childNodes].find(n => n.nodeType === 3), from = li.querySelector('.from');
    return { text, full: text ? text.nodeValue : '', from };
  });
  const talk = q('#talk'), log = q('#talk-log'), box = q('#talk-box');
  const you = Object.assign(doc.createElement('div'), { className: 'you', textContent: Q2 });
  const reply = Object.assign(doc.createElement('div'), { className: 'agent' });
  const first = Object.assign(doc.createElement('p'), { className: 'first-words', textContent: 'First words · 1 Dec' });
  first.setAttribute('role', 'note');
  const md = Object.assign(doc.createElement('div'), { className: 'md' }), mdP = doc.createElement('p'); md.append(mdP);
  const where = Object.assign(doc.createElement('details'), { className: 'where' });
  const sum = Object.assign(doc.createElement('summary'), { textContent: 'Where from' });
  const bq = doc.createElement('blockquote');
  bq.append(Object.assign(doc.createElement('p'), { textContent: PASSAGE }), Object.assign(doc.createElement('cite'), { textContent: CITE }));
  where.append(sum, bq);
  return { doc, q, logo, sw: q('#views .switch'), profile, caps, talk, log, box, you, reply, first, md, mdP, where, sum, cite: bq.querySelector('cite'),
    form: q('#talk-form'), key: {} };
}

/* Only touch the DOM when a value changes: cheap frames, and any frame order gives the same page. */
function put(store, k, v, apply) { if (store[k] !== v) { store[k] = v; apply(v); } }

function renderA(t) {
  const a = A, k = a.key, ten = t >= 28;
  // Sketcher: open from the cut at 3 s; closed from the cut into the build (13 s), so the run line reads clear
  const skOn = t >= 3 && t < 13 && !ten;
  put(k, 'skOn', skOn, v => { a.sk.hidden = !v; a.sk.classList.toggle('open', v); });
  // wide while the card is offered; back to normal as the record replaces it, so the log's lines stay in frame
  put(k, 'skW', t >= 10.5 && t < 12.32 ? SK_W4 : SK_W, v => { a.sk.style.width = v + 'px'; });
  put(k, 'box', t >= 3.1 && t < 4.35 ? typed(Q1, t, 3.1, 4.3) : '', v => { a.box.value = v; });
  put(k, 'focus', t >= 3 && t < 4.4, v => a.box.classList.toggle('fake-focus', v));
  put(k, 'boxShadow', t >= 3 && t < 4.4 ? '0 0 18px rgba(216,242,106,.16)' : '', v => { a.box.style.boxShadow = v; });
  put(k, 'you', t >= 4.35, v => { if (v) { a.you.textContent = Q1; a.log.prepend(a.you); } else a.you.remove(); });
  const n = t < 4.5 ? -1 : Math.round(visibleLen(A1) * seg(t, 4.5, 5.25));
  put(k, 'reply', n, v => { if (v < 0) a.reply.remove(); else { a.replyP.innerHTML = mdHTML(A1, v); if (!a.reply.isConnected) a.you.after(a.reply); } });
  // The Build card (build-card.js): offered at 9.6, pressed 12.2-12.32, then its record
  const cardKey = t < 9.6 ? '' : t < 12.2 ? 'offer' : t < 12.32 ? 'down' : 'record';
  put(k, 'card', cardKey, v => {
    if (a.card) a.card.el.remove(); a.card = null;
    if (!v) return;
    const card = buildCard({ doc: a.doc, view: buildCardView({ instructions: 3, knowledge: 388, skills: 6, unused: 15, sec: 1500 }, NAME), onBuild() {}, now: () => new Date(2026, 11, 1, 9, 41) });
    a.log.append(card.el); a.card = card;
    const b = card.el.querySelector('button');
    if (v === 'down') b.style.background = 'rgba(216,242,106,.16)';
    if (v === 'record') b.click();
  });
  // The menu: in at the split (5.3), the name lights as it lands (5.45)
  put(k, 'split', t >= 5.3 && !ten, v => a.doc.body.classList.toggle('split', v));
  put(k, 'name', t >= 5.45 ? NAME : '', v => { a.name.textContent = v; });
  put(k, 'nameLit', wordLit(t - 5.45), v => { a.name.style.textShadow = v === 'none' ? '' : v; });
  for (const s of SECTIONS) {
    const mine = FLIES.filter(f => f.sec === s);
    const landed = mine.filter(f => t >= f.leave + LEAVE_DUR).length;
    const line = t >= KINDLE_END[s] ? `${plural(COUNT[s])} · written` : landed ? plural(landed) : EMPTY;
    put(k, 'line:' + s, line, v => { a.lines[s].textContent = v; });
    const took = mine.some(f => (t - (f.leave + LEAVE_DUR) >= 0 && t - (f.leave + LEAVE_DUR) < .4) || (t - f.kindle >= 0 && t - f.kindle < .4));
    put(k, 'took:' + s, took, v => a.sections[s].classList.toggle('took', v));
  }
  // The run line (run-view words), 13.0-17.0
  const runOn = t >= 13 && t < 17;
  put(k, 'run', runOn, v => { a.run.hidden = !v; });
  let words = '';
  if (runOn) {
    if (t < 13.9) words = 'Building · 397 files · about 25 min · on this Mac';
    else if (t < 15.2) words = `Transcribing lisbon-workshop.m4a on this Mac · ${Math.round(lerp(1, 214, seg(t, 13.9, 15.15)))} of 397`;
    else if (t < 16.2) words = 'Writing Knowledge · 388 files';
    else words = 'Built · 397 files';
  }
  put(k, 'words', words, v => { a.words.textContent = v; });
  put(k, 'fill', runOn ? (100 * seg(t, 13, 16.2)).toFixed(2) : '0', v => { a.fill.style.width = v + '%'; });
}

function renderB(t) {
  const b = B, k = b.key;
  const talkOn = t >= 21.5;
  put(k, 'talkOn', talkOn, v => { b.talk.hidden = !v; if (b.sw) b.sw.hidden = v; b.profile.hidden = v; });
  // the capability rows type in (shot 7)
  b.caps.forEach((c, j) => {
    const a = 19.9 + j * .42;
    put(k, 'cap' + j, c.text ? typed(c.full, t, a, a + .38) : '', v => { if (c.text) c.text.nodeValue = v; });
    if (c.from) put(k, 'from' + j, seg(t, a + .38, a + .6).toFixed(3), v => { c.from.style.opacity = v; });
  });
  // the talk (shot 8): the box breathes, the question, first words, the answer, Where from
  put(k, 'ph', t < 23.1 ? `Say hello to ${NAME}…` : '', v => { b.box.placeholder = v; });
  put(k, 'tbox', t >= 22 && t < 23.1 ? typed(Q2, t, 22, 23) : '', v => { b.box.value = v; });
  put(k, 'tfocus', talkOn, v => b.box.classList.toggle('fake-focus', v));
  const breath = t < 22 ? .06 + .05 * (.5 - .5 * Math.cos(TAU * (t - 21.5) / 4.8 + Math.PI * .6)) : t < 23.1 ? .16 : 0;
  put(k, 'tshadow', talkOn && breath ? `0 0 18px rgba(216,242,106,${breath.toFixed(3)})` : '', v => { b.box.style.boxShadow = v; });
  put(k, 'tyou', t >= 23.1, v => { if (v) b.log.append(b.you); else b.you.remove(); });
  put(k, 'treply', t >= 23.1, v => { if (v) b.log.append(b.reply); else b.reply.remove(); });
  put(k, 'twait', t < 23.4, v => b.reply.classList.toggle('wait', v));
  put(k, 'tfirst', t >= 23.4, v => { if (v) b.reply.prepend(b.first); else b.first.remove(); });
  put(k, 'tfirstLit', wordLit(t - 23.4), v => { b.first.style.textShadow = v === 'none' ? '' : v; });
  const n = t < 23.4 ? -1 : Math.round(A2.length * seg(t, 23.4, 24.9));
  put(k, 'tmd', n, v => { b.mdP.textContent = v < 0 ? '…' : A2.slice(0, v); if (!b.md.isConnected) b.reply.append(b.md); });
  put(k, 'twhere', t >= 25, v => { if (v) b.reply.append(b.where); else b.where.remove(); });
  put(k, 'topen', t >= 25.95, v => { b.where.open = v; });
  put(k, 'height', t >= 21.5 && t < 25.5 ? 640 : t >= 25.5 && t < 28 ? 810 : 810, v => { frameB.style.height = v + 'px'; });
}

/* Camera per shot: which page, where, how close. Measures the live page where a shot frames a thing. */
function camera(t) {
  if (t < 3) return { page: 'A', c: camAt(720, 405, 1 + .02 * ease(t / 3)) };
  if (t < 5.3) return { page: 'A', c: clampCam(camAt(380, 597, lerp(1.9, 1.95, seg(t, 3, 5.3)))) };
  if (t < 6.5) return { page: 'A', c: clampCam(camAt(1113, 184, lerp(2.2, 2.26, seg(t, 5.3, 6.5)))) };
  if (t < 10.5) return { page: 'A', c: camAt(720, 405, lerp(1, 1.03, seg(t, 6.5, 10.5))) };
  if (t < 13) {
    // the card in the middle of the frame (the page's left edge is the frame's at the start); the top edge
    // stays in the gap between the reply's last line and the card, so no line is cut; close enough that the
    // card fills the frame, never so close that its Build button leaves the bottom edge
    const p = A.cardAt, gap = (p.textAbove + p.top) / 2;
    const s = Math.min(W / 2 / p.x, (H - 6) / (p.bottom + 28 - gap) / 1.04) * lerp(1, 1.04, seg(t, 10.5, 13));
    return { page: 'A', c: camAt(p.x, (p.textAbove + p.top) / 2 + H / 2 / s, s) };
  }
  if (t < 17) return { page: 'A', c: camAt(720, 405, lerp(1, 1.03, seg(t, 13, 17))) };
  // the face, centred on the field (x 0-1060); from 1.4x the menu (x >= 1060) is fully out of frame
  if (t < 19.5) return { page: 'A', c: clampCam(mix(camAt(530, 405, 1.4), camAt(530, 405, 2.0), ease(seg(t, 17, 19.3)))) };
  if (t < 21.5) return { page: 'B', c: mix(camAt(720, 128, 2.5), camAt(720, 360, 1.15), ease(seg(t, 19.5, 20.4))) };
  if (t < 28) {
    const talk = talkCam();
    if (t < 26) return { page: 'B', c: clampCam({ ...talk, s: talk.s * lerp(1, 1.03, seg(t, 21.5, 26)) }, 900) };
    // Punch in on the passage and its file as "Where from" opens (a cut, so the header never slides
    // half out of the top edge), then a slow push. The top edge stays in the gap between the tagline
    // and the question; the left edge keeps the text column's margin.
    const cr = B.cite.getBoundingClientRect(), s9 = lerp(2.45, 2.52, seg(t, 26, 28)), cx = cr.left - 14 + W / 2 / s9;
    const gapY = (B.q('#desc').getBoundingClientRect().bottom + B.you.getBoundingClientRect().top) / 2;
    return { page: 'B', c: clampCam(camAt(cx, gapY + H / 2 / s9, s9)) };
  }
  return { page: 'B', c: camAt(720, 128 + (405 - 330) / 1.3, 1.3) };
}
function talkCam() {
  const top = B.logo.getBoundingClientRect().top - 12, bottom = B.box.getBoundingClientRect().bottom + 16;
  // logo to Talk box in the top 600 css px, so the title sits under the box on the same line as the others
  const s = Math.min(1.3, 590 / (bottom - top));
  // the "← Agents" link stays wholly above the top edge, never half in frame
  const back = B.q('a.back'), clear = back ? back.getBoundingClientRect().bottom + H / 2 / s + 2 / s : -Infinity;
  return { cx: 720, cy: Math.max(top + (H / 2 - 24) / s, clear), s };
}

/* Cursor path per shot (page coords of the page on screen), with its press. */
function cursorAt(t, cam) {
  if (t < 3) {
    if (t < .3) return null;
    const drag = ease(seg(t, .3, 1.5));
    const p = { x: lerp(1520, DROP.x, drag), y: lerp(560, DROP.y, drag) + Math.sin(drag * Math.PI) * -30 };
    if (t > 1.85) { const k = ease(seg(t, 1.85, 2.9)); p.x += 70 * k; p.y += 46 * k; }
    return { ...p, scr: true };
  }
  if (t >= 10.5 && t < 13) {
    const target = A.btnAt, startP = { x: target.x - 150, y: target.y - 110 }, k = ease(seg(t, 10.7, 12.0));
    const p = { x: lerp(startP.x, target.x + 4, k), y: lerp(startP.y, target.y + 2, k) };
    if (t > 12.5) { const m = ease(seg(t, 12.5, 13)); p.x += 30 * m; p.y += 26 * m; }
    return { ...p, down: t >= 12.2 && t < 12.32 };
  }
  if (t >= 25.5 && t < 28) {
    const r = B.sum.getBoundingClientRect(), target = { x: r.left + 34, y: r.top + r.height / 2 + 2 };
    const k = ease(seg(t, 25.5, 25.85));
    const p = { x: lerp(target.x + 170, target.x, k), y: lerp(target.y + 90, target.y, k) };
    if (t > 26.1) { const m = ease(seg(t, 26.1, 26.8)); p.x += 120 * m; p.y += 70 * m; }
    return { ...p, down: t >= 25.9 && t < 26.0 };
  }
  return null;
}

function sizeCanvas(cv, cssW, cssH, scale) {
  const w = Math.round(cssW * scale), h = Math.round(cssH * scale);
  if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
  const ctx = cv.getContext('2d'); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, w, h); ctx.setTransform(scale, 0, 0, scale, 0, 0);
  ctx.fillStyle = FLY; return ctx;
}

function renderAt(tIn) {
  const t = ((tIn % LOOP) + LOOP) % LOOP;
  renderA(t); renderB(t);
  const { page, c } = camera(t);
  const ten = t >= 28;
  // pages: A under, B over; B shows from 19.5 and fades out 28.0-28.4 in shot 10
  const showB = t >= 19.5, bAlpha = ten ? 1 - ease(seg(t, 28, 28.4)) : 1;
  frameB.style.visibility = showB && bAlpha > 0 ? 'visible' : 'hidden';
  frameB.style.opacity = String(bAlpha);
  const camA = page === 'A' ? c : camAt(720, 405, 1), camB = page === 'B' ? c : camAt(720, 405, 1);
  frameA.style.transform = camCSS(camA); frameB.style.transform = camCSS(camB);
  frameA.style.visibility = (!showB || ten) ? 'visible' : 'hidden';
  // A's sky: drifters (shot 1), the files' fireflies (1-6), the face (6)
  // Backing resolution in 0.5 steps of the zoom: sharp under the camera, reallocated only at cuts (not every frame)
  const step = s => Math.ceil(Math.min(3, s) * 2) / 2;
  const sky = sizeCanvas(A.sky, W, H, DPR() * step(camA.s));
  if (t < 28) {
    if (t < 3) { sky.globalCompositeOperation = 'source-over'; for (let i = 0; i < 24; i++) { const p = driftAt(i, t); solid(sky, p.x, p.y, 1.8, .32); } }
    drawFlies(sky, t);
    if (t >= LAND && t < 19.5) { sky.globalCompositeOperation = 'lighter'; for (let i = 0; i < 24; i++) { const d = faceDot(i, t, 530, 405, 140); sprite(sky, d.img, d.x, d.y, d.d, d.a); } }
    sky.globalCompositeOperation = 'source-over'; sky.globalAlpha = 1;
  }
  // B's logo canvas: the same face, 112 css (shots 7-9)
  const lg = sizeCanvas(B.logo, 112, 112, DPR() * step(camB.s));
  if (t >= 19.5 && !ten) { lg.globalCompositeOperation = 'lighter'; for (let i = 0; i < 24; i++) { const d = faceDot(i, t, 56, 56, 112); sprite(lg, d.img, d.x, d.y, d.d, d.a); } lg.globalCompositeOperation = 'source-over'; lg.globalAlpha = 1; }
  // Screen space: the face for the end card, which drifts out into the opening's 24 field dots
  const f = sizeCanvas(fx, W, H, DPR());
  if (ten) {
    const m = ease(seg(t, 28.9, 30));
    for (let i = 0; i < 24; i++) {
      const d = faceDot(i, t, 720, 330, 112 * 1.3), p = driftAt(i, t);
      const x = lerp(d.x, p.x, m), y = lerp(d.y, p.y, m);
      f.globalCompositeOperation = 'lighter'; sprite(f, d.img, x, y, lerp(d.d, 3.6, m), d.a * (1 - m));
      f.globalCompositeOperation = 'source-over'; solid(f, x, y, 1.8, .32 * m);
    }
    f.globalCompositeOperation = 'source-over'; f.globalAlpha = 1;
  }
  // cursor and the Finder folder it drags
  const cu = cursorAt(t, c);
  if (cu) {
    const sp = cu.scr ? { x: cu.x, y: cu.y } : toScreen(c, cu.x, cu.y), cs = cu.scr ? 1 : clamp(c.s, 1, 1.6) * (cu.down ? .92 : 1);
    cursor.style.display = ''; cursor.style.transform = `translate(${sp.x.toFixed(2)}px, ${sp.y.toFixed(2)}px) scale(${cs.toFixed(3)})`;
  } else cursor.style.display = 'none';
  const fo = t >= .3 && t < 1.85;
  folder.style.display = fo ? '' : 'none';
  if (fo && cu) {
    const rel = seg(t, 1.7, 1.85);
    folder.style.opacity = String(.88 * (1 - rel));
    folder.style.transform = `translate(${(cu.x - 60).toFixed(2)}px, ${(cu.y - 36).toFixed(2)}px) scale(${(1 - .35 * rel).toFixed(3)})`;
  }
  // titles
  const T = [["Drop in a life’s work.", .6, 2.8, 652], ['Built on your Mac.', 13.4, 16.8, 652], ['Talk to it.', 22.0, 25.3, 652]].find(x => t >= x[1] && t < x[2]);
  if (T) { const o = fade(t, T[1], T[2]); title.textContent = T[0]; title.style.opacity = o.toFixed(3); title.style.top = (T[3] + 8 * (1 - ease(seg(t, T[1], T[1] + .5)))).toFixed(2) + 'px'; }
  else title.style.opacity = '0';
  const eo = ten ? fade(t, 28.2, 29.8) : 0;
  end.style.opacity = eo.toFixed(3);
  return true;
}

window.ready = (async () => {
  await Promise.all([loaded(frameA), loaded(frameB)]);
  await Promise.all([frameA.contentDocument.fonts.ready, frameB.contentDocument.fonts.ready, document.fonts.ready]);
  A = setupA(frameA.contentDocument); B = setupB(frameB.contentDocument);
  window.renderAt = renderAt;
  const q = new URLSearchParams(location.search).get('t');
  renderAt(q != null ? +q : 0);
  return true;
})();
