// The 30 s loop (v2, the calm cut: updates/2026-12-01 PRESENTATION - OPEN/loop-video-script-v2.md), as a pure
// function of time. Two real pages of the app (served without their boot script by serve.mjs) sit in iframes;
// this file sets their DOM, draws the fireflies and the face with the app's own maths, and moves a camera.
// A video-only stylesheet hides every bit of UI a shot doesn't need; the real app is not changed.
// window.renderAt(t) puts the whole scene at t seconds (0 <= t < 30). Any t, any order: nothing here
// depends on the frame before, so a renderer can jump straight to a frame.
//
//   1  0-6    The drop.            "Drop in a life’s work."
//   2  6-12   It becomes someone.  "It learns how they think."
//   3  12-19  You talk to it.      "Talk to it."
//   4  19-25  You can check it.    "See exactly where it came from."
//   5  25-30  The headline, and back to frame 0.
import { flash, topicColor, makeLook, layoutOf } from '/fireflies-dna.js';
import { FLY, hash, rng } from '/firefly-orbit.js';
import { wanderAt, flightAt, FLY_MS } from '/creation-screen.js';

const W = 1440, H = 810, LOOP = 30, TAU = Math.PI * 2;
const NAME = 'Ines Duarte';
const Q = 'They want my number first. Do I give it?';
const A2 = 'Not yet. Let them say the first number.';
const PASSAGE = 'Whoever says the first number has drawn the map.';
const CITE = 'lisbon-workshop-2019.txt';
const CAPTIONS = [
  ['Drop in a life’s work.', .8, 5.4],
  ['It learns how they think.', 6.8, 11.4],
  ['Talk to it.', 12.8, 18.4],
  ['See exactly where it came from.', 20.6, 24.4],
];
const END = [25.6, 29.4];
const BASELINE = 679;                 // css px of 810 = 905 of 1080: every caption and the headline sit on it

/* ---------- small maths ---------- */
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, k) => a + (b - a) * k;
const seg = (t, a, b) => clamp((t - a) / (b - a));
const ease = x => (x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);   // in-out cubic
const fade = (t, a, b, f = .4) => Math.min(seg(t, a, a + f), 1 - seg(t, b - f, b));   // 0 -> 1 -> 0
const typed = (text, t, a, b) => text.slice(0, Math.round(text.length * seg(t, a, b)));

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
const FLASHES = [10.2, 25.4];         // the face lights once as it forms, and once on the end card
const faceFlash = t => Math.max(...FLASHES.map(f => flash((t - f) * 1000)));
/* Dot i of the face at t, centred (cx, cy), size css px (56 = the logo's own box). */
function faceDot(i, t, cx, cy, size) {
  const d = FACE[i], k = size / 56;
  const ux = d.ux + Math.sin(t / 8 * TAU + d.seedA) * 1.5, uy = d.uy + Math.cos(t / 8 * TAU + d.seedB) * 1.5;
  const b = faceFlash(t);
  return { x: cx + ux * d.scale * k, y: cy + uy * d.scale * k, d: 2 * d.r * (1 + .3 * b) * k, a: .55 + .45 * b, img: spriteOf(d.color) };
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

/* ---------- shots 1-2: the 412 files' fireflies spill out, wander, then fly into the face ---------- */
const SPILL = 1.7, CLOCK0 = 60000, FIELD = { w: W, h: H };
const DROP = { x: 720, y: 400 };            // where the folder is let go: the middle of the field
const FACE_AT = { x: 720, y: 405, size: 220 };   // the face in shot 2 (A page coords)
const GATHER = [6.3, 9.9], GATHER_DUR = 1.5;     // the flies leave for the face over 6.3-8.4 and land by 9.9
const FLIES = (() => {
  const r = rng(hash('loop:flies')), flies = [];
  for (let i = 0; i < 412; i++) {
    const a = r() * TAU;
    flies.push({ id: 'f' + i, used: i >= 15, delay: .4 * Math.pow(r(), 1.4), tan: { x: Math.cos(a), y: Math.sin(a) },
      jx: (r() - .5) * 14, jy: (r() - .5) * 10, dot: Math.floor(r() * 24), ox: (r() - .5) * 6, oy: (r() - .5) * 6, k: r() });
  }
  const used = flies.filter(f => f.used).sort((a, b) => a.k - b.k);
  used.forEach((f, n) => { f.leave = GATHER[0] + (GATHER[1] - GATHER_DUR - GATHER[0]) * n / (used.length - 1); });
  return flies;
})();
const faceIn = t => ease(seg(t, 7.4, 10.2));     // the face grows in as the flies land

function drawFlies(ctx, t) {
  if (t < SPILL || t >= 12.3) return;
  const T = CLOCK0 + t * 1000, flyS = FLY_MS / 1000 * 1.6;   // the spill a little slower than the app's: calm
  for (const f of FLIES) {
    const born = SPILL + f.delay;
    if (t < born) continue;
    // 1. spilling out of the dropped folder to its own wander spot
    if (t < born + flyS) {
      const u = (t - born) / flyS, from = { x: DROP.x + f.jx, y: DROP.y + f.jy };
      const p = flightAt(from, f.tan, wanderAt(f.id, T, FIELD), u), k = seg(u, .7, 1);
      ctx.globalCompositeOperation = 'lighter'; sprite(ctx, spriteOf(FLY), p.x, p.y, 18, .8 * (1 - k));
      ctx.globalCompositeOperation = 'source-over'; solid(ctx, p.x, p.y, 1.8, .32 * k);
      continue;
    }
    // 2. wandering the whole field, dim; the 15 files that aren't used fade out as the face forms
    if (!f.used || t < f.leave) {
      const p = wanderAt(f.id, T, FIELD), out = f.used ? 1 : 1 - seg(t, 6.6, 8.2);
      ctx.globalCompositeOperation = 'source-over'; solid(ctx, p.x, p.y, 1.8, (.32 + p.glow) * out);
      continue;
    }
    // 3. flying, lit, to a dot of the face, and melting into it on arrival
    const u = (t - f.leave) / GATHER_DUR;
    if (u >= 1) continue;
    const d = faceDot(f.dot, t, FACE_AT.x, FACE_AT.y, FACE_AT.size), to = { x: d.x + f.ox, y: d.y + f.oy };
    const p = flightAt(wanderAt(f.id, CLOCK0 + f.leave * 1000, FIELD), f.tan, to, u);
    const lit = seg(u, 0, .2) * (1 - seg(u, .75, 1));
    ctx.globalCompositeOperation = 'lighter'; sprite(ctx, spriteOf(FLY), p.x, p.y, 14, .7 * lit);
    ctx.globalCompositeOperation = 'source-over'; solid(ctx, p.x, p.y, 1.8, .32 * (1 - seg(u, 0, .2)));
  }
  ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
}
/* The 24 drifters: drifting (shot 1), then each flies to its own dot of the face (shot 2). */
function drawDrifters(ctx, t) {
  if (t >= 12.3) return;
  const fi = faceIn(t);
  ctx.globalCompositeOperation = 'source-over';
  for (let i = 0; i < 24; i++) {
    const p = driftAt(i, t), m = ease(seg(t, 6.3 + .04 * i, 9.0 + .04 * i)), d = faceDot(i, t, FACE_AT.x, FACE_AT.y, FACE_AT.size);
    solid(ctx, lerp(p.x, d.x, m), lerp(p.y, d.y, m), 1.8, .32 * (1 - fi));
  }
}
function drawFace(ctx, t, cx, cy, size, a) {
  if (a <= 0) return;
  ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 24; i++) { const d = faceDot(i, t, cx, cy, size); sprite(ctx, d.img, d.x, d.y, d.d, d.a * a); }
  ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
}

/* ---------- the camera ---------- */
const camAt = (cx, cy, s) => ({ cx, cy, s });
const mix = (a, b, k) => ({ cx: lerp(a.cx, b.cx, k), cy: lerp(a.cy, b.cy, k), s: Math.exp(lerp(Math.log(a.s), Math.log(b.s), k)) });
const toScreen = (c, x, y) => ({ x: W / 2 + (x - c.cx) * c.s, y: H / 2 + (y - c.cy) * c.s });
const camCSS = c => `translate(${(W / 2 - c.cx * c.s).toFixed(3)}px, ${(H / 2 - c.cy * c.s).toFixed(3)}px) scale(${c.s.toFixed(5)})`;
const ID = camAt(W / 2, H / 2, 1);

/* ---------- the scene ---------- */
const $ = s => document.querySelector(s);
const frameA = $('#A'), frameB = $('#B'), fx = $('#fx'), cursor = $('#cursor'), folder = $('#folder'), title = $('#title'), end = $('#end');
const DPR = () => window.devicePixelRatio || 1;
let A, B, M;   // the two documents and the bits this scene drives; M: B's layout, measured once

const KILL = `*, *::before, *::after { transition: none !important; animation: none !important; caret-color: transparent !important; }
  html, body { background: #0B1410 !important; scrollbar-width: none; } ::-webkit-scrollbar { display: none; }`;
/* Video-only: page A is only its firefly sky (no menu, Sketcher, header, handle, home, notes). */
const VIDEO_A = `body > :not(#sky) { display: none !important; }`;
/* Video-only: page B is only the face and Talk (no name, description, switch, capability map, top links). */
const VIDEO_B = `.top, #name, #desc, #views > .switch, #profile, #dna, #not-yet, #talk-err { display: none !important; }
  #talk-form { position: static !important; transform: none !important; width: 100% !important; margin-top: 14px; }
  #talk-box::placeholder { color: transparent !important; }
  .fake-focus { outline: none !important; border-color: rgba(216,242,106,.5) !important; box-shadow: 0 0 18px rgba(216,242,106,.16) !important; }`;
const loaded = f => new Promise(res => { if (f.contentDocument && f.contentDocument.readyState === 'complete' && f.contentDocument.body && f.contentDocument.body.children.length) res(); else f.addEventListener('load', () => res(), { once: true }); });
const style = (doc, css) => doc.head.append(Object.assign(doc.createElement('style'), { textContent: css }));

function setupA(doc) {
  style(doc, KILL); style(doc, VIDEO_A);
  return { doc, sky: doc.querySelector('#sky') };
}

function setupB(doc) {
  style(doc, KILL); style(doc, VIDEO_B);
  const q = s => doc.querySelector(s);
  q('#name').textContent = NAME;
  const logo = q('#logo'); logo.hidden = false;
  q('#views').hidden = false; q('#chat').hidden = false; q('#talk').hidden = false;
  const log = q('#talk-log'), box = q('#talk-box'), form = q('#talk-form');
  box.placeholder = '';
  // The real reply's DOM (talk-view): div > .md p, then details.where > summary + blockquote > p + cite
  const you = Object.assign(doc.createElement('div'), { className: 'you', textContent: Q });
  const reply = doc.createElement('div');
  const md = Object.assign(doc.createElement('div'), { className: 'md' }), mdP = doc.createElement('p'); md.append(mdP);
  const where = Object.assign(doc.createElement('details'), { className: 'where' });
  const sum = Object.assign(doc.createElement('summary'), { textContent: 'Where from' });
  const bq = doc.createElement('blockquote');
  const passage = Object.assign(doc.createElement('p'), { textContent: PASSAGE }), cite = Object.assign(doc.createElement('cite'), { textContent: CITE });
  bq.append(passage, cite); where.append(sum, bq); reply.append(md, where);
  const b = { doc, q, logo, log, box, form, you, reply, md, mdP, where, sum, passage, cite, key: {} };
  // Measure the layouts the camera frames, once: before the send (logo + box) and with Where from open.
  const lr = logo.getBoundingClientRect(), boxR = box.getBoundingClientRect();
  form.hidden = true; log.append(you, reply); mdP.textContent = A2; where.open = true;
  const ink = el => { const r = doc.createRange(); r.selectNodeContents(el); return r.getBoundingClientRect(); };
  const rs = [ink(mdP), ink(sum), ink(passage), ink(cite)];
  const mdR = ink(mdP), youR = you.getBoundingClientRect(), whereClosed = (where.open = false, ink(sum));
  M = {
    logo: { x: lr.left + lr.width / 2, y: lr.top + lr.height / 2, top: lr.top },
    boxBottom: boxR.bottom, youTop: youR.top, whereBottom: whereClosed.bottom, mdTop: mdR.top,
    proof: { left: Math.min(...rs.map(r => r.left)), right: Math.max(...rs.map(r => r.right)), top: mdR.top, bottom: Math.max(...rs.map(r => r.bottom)) },
  };
  you.remove(); reply.remove(); form.hidden = false; mdP.textContent = '';
  return b;
}

/* Only touch the DOM when a value changes: cheap frames, and any frame order gives the same page. */
function put(store, k, v, apply) { if (store[k] !== v) { store[k] = v; apply(v); } }

function renderB(t) {
  const b = B, k = b.key;
  // shot 3: the question types itself into the Talk box (no cursor), is sent, and the answer streams in
  put(k, 'tbox', t >= 13.0 && t < 14.5 ? typed(Q, t, 13.0, 14.4) : '', v => { b.box.value = v; });
  put(k, 'tfocus', t >= 12.9 && t < 14.5, v => b.box.classList.toggle('fake-focus', v));
  put(k, 'sent', t >= 14.5, v => { b.form.hidden = v; if (v) b.log.append(b.you); else b.you.remove(); });
  const n = t < 15.0 ? -1 : Math.round(A2.length * seg(t, 15.0, 16.4));
  put(k, 'reply', n, v => { if (v < 0) b.reply.remove(); else { b.mdP.textContent = A2.slice(0, v); if (!b.reply.isConnected) b.log.append(b.reply); } });
  put(k, 'where', t >= 16.6, v => { b.where.hidden = !v; });
  // shot 4: Where from opens on the click; the question fades out and the answer dims, so the passage leads
  put(k, 'open', t >= 20.0, v => { b.where.open = v; });
  put(k, 'youA', (1 - ease(seg(t, 20.0, 20.6))).toFixed(3), v => { b.you.style.opacity = v; });
  put(k, 'mdA', lerp(1, .35, ease(seg(t, 20.0, 20.6))).toFixed(3), v => { b.md.style.opacity = v; });
}

/* Camera per shot, page coords of the page on screen. */
const faceScreen = FACE_AT.size * 1.06;              // the face's screen size at the match cut (A's camera at 12 s)
function camB3(t) {
  // from the match cut (B's logo exactly where A's face was) back to the face and the Talk box, then a slow push
  const match = camAt(M.logo.x, M.logo.y, faceScreen / 112);
  const s = 1.9, frame = camAt(720, M.logo.top + (405 - 130) / s, s);
  const c = mix(match, frame, ease(seg(t, 12.0, 13.4)));
  return { ...c, s: c.s * lerp(1, 1.03, ease(seg(t, 13.4, 19))) };
}
function camB4(t) {
  // in to the answer and its source, the proof's middle a little above the frame's (clear of the caption)
  const p = M.proof, s = 3.0, target = camAt((p.left + p.right) / 2, (p.top + p.bottom) / 2 + (405 - 350) / s, s);
  const c = mix(camB3(19), target, ease(seg(t, 19, 21)));
  return { ...c, s: c.s * lerp(1, 1.03, ease(seg(t, 21, 25))) };
}
function camera(t) {
  if (t < 6) return { page: 'A', c: camAt(720, 405, lerp(1, 1.03, ease(t / 6))) };
  if (t < 12.25) return { page: 'A', c: camAt(720, 405, lerp(1.03, 1.06, ease(seg(t, 6, 12)))) };
  if (t < 19) return { page: 'B', c: camB3(t) };
  if (t < 25.4) return { page: 'B', c: camB4(Math.min(t, 25)) };
  return { page: 'A', c: ID };
}

/* Cursor path per shot, with its press. scr: screen coords; else page coords of the page on screen. */
function cursorAt(t) {
  if (t >= .3 && t < 3.4) {
    const drag = ease(seg(t, .3, 1.5));
    const p = { x: lerp(1520, DROP.x, drag), y: lerp(560, DROP.y, drag) + Math.sin(drag * Math.PI) * -30 };
    if (t > 1.9) { const k = ease(seg(t, 1.9, 3.4)); p.x = lerp(p.x, 1520, k); p.y = lerp(p.y, 900, k); }
    return { ...p, scr: true };
  }
  if (t >= 19.2 && t < 21.2) {
    const r = B.sum.getBoundingClientRect(), target = { x: r.left + 30, y: r.top + r.height / 2 + 1 };
    const k = ease(seg(t, 19.2, 19.9)), p = { x: lerp(target.x + 120, target.x, k), y: lerp(target.y + 70, target.y, k) };
    if (t > 20.2) { const m = ease(seg(t, 20.2, 21.2)); p.x += 260 * m; p.y += 150 * m; }
    return { ...p, down: t >= 19.95 && t < 20.05 };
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
  renderB(t);
  const { page, c } = camera(t);
  // pages: A under, B over. B dissolves in at the match cut (12.0-12.25) and fades out to the bare field (25.0-25.4)
  const bA = t < 12 || t >= 25.4 ? 0 : t < 12.25 ? ease(seg(t, 12, 12.25)) : t >= 25 ? 1 - ease(seg(t, 25, 25.4)) : 1;
  frameB.style.visibility = bA > 0 ? 'visible' : 'hidden';
  frameB.style.opacity = bA.toFixed(4);
  frameA.style.visibility = bA < 1 ? 'visible' : 'hidden';
  const camA = page === 'A' ? c : t < 13 ? camera(12).c : ID, camB = page === 'B' ? c : t >= 25 ? camB4(25) : camB3(12);
  frameA.style.transform = camCSS(camA); frameB.style.transform = camCSS(camB);
  window.__cam = { A: camA, B: camB, bA };
  // A's sky (shots 1-2): the drifters, the files' fireflies, the face forming. Backing resolution in 0.5 steps of the zoom.
  const step = s => Math.ceil(Math.min(3, s) * 2) / 2;
  const sky = sizeCanvas(A.sky, W, H, DPR() * step(camA.s));
  if (t < 12.3) {
    drawDrifters(sky, t); drawFlies(sky, t);
    drawFace(sky, t, FACE_AT.x, FACE_AT.y, FACE_AT.size, faceIn(t));
  }
  // B's logo canvas: the same face, 112 css (shots 3-4)
  const lg = sizeCanvas(B.logo, 112, 112, DPR() * step(camB.s));
  if (bA > 0) drawFace(lg, t, 56, 56, 112, 1);
  // Screen space (shot 5): the face alone on the field, which loosens into the opening's 24 drifters
  const f = sizeCanvas(fx, W, H, DPR());
  if (t >= 25) {
    const m = ease(seg(t, 28, 30)), a = ease(seg(t, 25, 25.5));
    for (let i = 0; i < 24; i++) {
      const d = faceDot(i, t, 720, 360, 180), p = driftAt(i, t);
      const x = lerp(d.x, p.x, m), y = lerp(d.y, p.y, m);
      f.globalCompositeOperation = 'lighter'; sprite(f, d.img, x, y, lerp(d.d, 3.6, m), d.a * a * (1 - m));
      f.globalCompositeOperation = 'source-over'; solid(f, x, y, 1.8, .32 * m);
    }
    f.globalCompositeOperation = 'source-over'; f.globalAlpha = 1;
  }
  // cursor and the Finder folder it drags in (shot 1)
  const cu = cursorAt(t);
  if (cu) {
    const sp = cu.scr ? { x: cu.x, y: cu.y } : toScreen(c, cu.x, cu.y), cs = cu.scr ? 1 : clamp(c.s, 1, 1.6) * (cu.down ? .92 : 1);
    cursor.style.display = ''; cursor.style.transform = `translate(${sp.x.toFixed(2)}px, ${sp.y.toFixed(2)}px) scale(${cs.toFixed(3)})`;
  } else cursor.style.display = 'none';
  const fo = t >= .3 && t < 1.85 && cu;
  folder.style.display = fo ? '' : 'none';
  if (fo) {
    const rel = seg(t, 1.7, 1.85);
    folder.style.opacity = String(.9 * (1 - rel));
    folder.style.transform = `translate(${(cu.x - 60).toFixed(2)}px, ${(cu.y - 36).toFixed(2)}px) scale(${(1 - .35 * rel).toFixed(3)})`;
  }
  // one caption per shot, one baseline, 400 ms fades; then the headline and the tag
  const cap = CAPTIONS.find(x => t >= x[1] && t < x[2]);
  if (cap) { title.textContent = cap[0]; title.style.opacity = fade(t, cap[1], cap[2]).toFixed(3); }
  else title.style.opacity = '0';
  end.style.opacity = (t >= END[0] && t < END[1] ? fade(t, END[0], END[1]) : 0).toFixed(3);
  return true;
}

/* Put an element's first baseline on y = BASELINE (measured with a zero-height inline marker). */
function onBaseline(el, text) {
  const probe = document.createElement('span'); probe.style.cssText = 'display:inline-block;width:0;height:0;vertical-align:baseline';
  const keep = el.textContent; el.textContent = text; el.append(probe); el.style.top = '0px';
  const off = probe.getBoundingClientRect().top - el.getBoundingClientRect().top;
  el.textContent = keep; el.style.top = (BASELINE - off).toFixed(2) + 'px';
}

window.ready = (async () => {
  await Promise.all([loaded(frameA), loaded(frameB)]);
  await Promise.all([frameA.contentDocument.fonts.ready, frameB.contentDocument.fonts.ready, document.fonts.ready]);
  frameA.style.transform = frameB.style.transform = 'none';
  A = setupA(frameA.contentDocument); B = setupB(frameB.contentDocument);
  onBaseline(title, CAPTIONS[0][0]);
  const h1 = end.querySelector('h1'); end.style.top = '0px';
  const probe = document.createElement('span'); probe.style.cssText = 'display:inline-block;width:0;height:0;vertical-align:baseline'; h1.append(probe);
  end.style.top = (BASELINE - probe.getBoundingClientRect().top).toFixed(2) + 'px'; probe.remove();
  window.renderAt = renderAt;
  const q = new URLSearchParams(location.search).get('t');
  renderAt(q != null ? +q : 0);
  return true;
})();
