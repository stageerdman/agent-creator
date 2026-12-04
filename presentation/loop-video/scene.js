// The 55 s loop (v5: updates/2026-12-01 PRESENTATION - OPEN/loop-video-script-v5.md): a 7 s opening, a group chat
// where three real people answer you (see "v5: the opening" below), then the v4/v3 life's work story
// (loop-video-script-v3.md) retimed: shots 1-2 at 4 s each, the rest +5 s. As a pure function of time.
// The v3 notes below are in v3's own time t (0-50 s); renderAt(T) maps the v4 time T onto it (v3At). Her talk and her folder are designed scenes drawn here, with dummy content for an invented
// person (no face, no real footage, book, logo or channel). The drop, the field, the mark and the chat are the
// app's two real pages (served without their boot script by serve.mjs) in iframes; this file sets their DOM, draws
// the fireflies and the mark with the app's own maths, and moves a camera. A video-only stylesheet hides every bit
// of app UI a shot doesn't need; the real app is not changed.
// window.renderAt(t) puts the whole scene at t seconds (0 <= t < 50). Any t, any order: nothing here depends on
// the frame before, so a renderer can jump straight to a frame.
//
//   1  0-5    Her talk (paused at 14:20).        "Every talk."
//   2  5-10   Her folder: everything she made.   "Every book. Every note."
//   3  10-15  ⌘A, drag, drop (412).              "Drop in a life’s work."
//   4  15-19  The fireflies go home.             "Every file finds its place."
//   5  19-24  They form her mark.                "It learns how they think."
//   6  24-31  First question.                    "Talk to it."
//   7  31-37  Second question.                   "It answers the way they would."
//   8  37-45  Third question, Where from opens.  "See exactly where it came from."
//   9  45-50  The headline; the mark fades to the dark that frame 0 fades up from.
import { flash, topicColor, makeLook, layoutOf } from '/fireflies-dna.js';
import { FLY, hash, rng } from '/firefly-orbit.js';
import { flightAt } from '/creation-screen.js';
import { NAME, LOOP, V3_LOOP, OPENING, PEOPLE, ASK, GROUP, members, SYSTEM, TAPBACKS, CREDIT, CREDIT_AT, CAPTIONS, END, EXCHANGES, UNDERLINED, FILES, BOOKS, PLAYER_TIME } from '/loop/content.mjs';

const W = 1440, H = 810, TAU = Math.PI * 2;
const BASELINE = 679;                 // css px of 810 = 905 of 1080: every caption and the headline sit on it

/* ---------- small maths ---------- */
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, k) => a + (b - a) * k;
const seg = (t, a, b) => clamp((t - a) / (b - a));
const ease = x => (x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);   // in-out cubic
const fade = (t, a, b, f = .4) => Math.min(seg(t, a, a + f), 1 - seg(t, b - f, b));   // 0 -> 1 -> 0
const typed = (text, t, a, b) => text.slice(0, Math.round(text.length * seg(t, a, b)));
const rgba = (c, a) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;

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

/* ================= the designed scenes: her talk and the other thumbnails (all drawn, all invented) ================= */
const WARM = [255, 196, 130], COOL = [170, 192, 232];

/* A woman seen from behind, feet at (0,0), about 350 units tall. lift 0..1 raises her right hand; turn 0..1 a slight turn. */
function drawPerson(g, x, y, s, lift, turn, light) {
  g.save(); g.translate(x, y); g.scale(s, s);
  const sh = 1 - .07 * turn, hx = 5 * turn;
  const half = d => {   // one side of the body (d = 1 right, -1 left): shoulder, waist, hip, trouser leg, shoe
    const X = x => d * x * sh;
    g.beginPath(); g.moveTo(X(-4), -290);   // each half reaches 4 past the middle, so no seam shows
    g.lineTo(X(30), -291); g.bezierCurveTo(X(50), -290, X(57), -280, X(56), -262);
    g.bezierCurveTo(X(55), -232, X(45), -204, X(41), -180);
    g.bezierCurveTo(X(43), -164, X(45), -152, X(44), -140);
    g.bezierCurveTo(X(38), -92, X(25), -42, X(21), -9);
    g.lineTo(X(27), -4); g.quadraticCurveTo(X(29), 1, X(22), 1); g.lineTo(X(5), 1); g.lineTo(X(6), -9);
    g.bezierCurveTo(X(7), -60, X(5), -112, 0, -134); g.lineTo(X(-4), -140); g.closePath(); g.fill();
  };
  const shape = () => {
    half(1); half(-1);
    g.fillRect(-8 + hx * .5, -304, 16, 18);   // neck
    g.beginPath(); g.ellipse(hx, -326, 21, 25, 0, 0, TAU); g.fill();   // head, hair from behind: a low bob
    g.beginPath(); g.moveTo(-22 + hx, -330); g.bezierCurveTo(-25 + hx, -306, -24 + hx, -296, -15 + hx, -294);
    g.lineTo(15 + hx, -294); g.bezierCurveTo(24 + hx, -296, 25 + hx, -306, 22 + hx, -330); g.closePath(); g.fill();
    g.lineCap = 'round'; g.lineJoin = 'round';
    g.lineWidth = 14; g.beginPath(); g.moveTo(-48 * sh, -268); g.quadraticCurveTo(-57 * sh, -212, -53 * sh, -158); g.stroke();   // left arm hangs
    const ex = lerp(57, 80, lift), ey = lerp(-210, -226, lift), wx = lerp(52, 112, lift), wy = lerp(-156, -258, lift);
    g.beginPath(); g.moveTo(48 * sh, -268); g.lineTo(ex * sh, ey); g.lineWidth = 13; g.lineTo(wx * sh, wy); g.stroke();   // right arm lifts
    g.beginPath(); g.ellipse(wx * sh + 2 * lift, wy - 5 * lift, 6.5, 8.5, .4 * lift, 0, TAU); g.fill();
  };
  g.save(); g.translate(2.4, -1.4); g.fillStyle = g.strokeStyle = rgba(light, .6); shape(); g.restore();   // rim light
  g.fillStyle = g.strokeStyle = '#0B0908'; shape();
  g.globalAlpha = .55; g.strokeStyle = rgba(light, .35); g.lineWidth = 2; g.beginPath(); g.ellipse(hx, -326, 20, 24, 0, -1.9, -.3); g.stroke();   // hair sheen
  g.restore();
}

/* A talk on a dark stage seen from behind the speaker, the hall full in front. Drawn in a 1440x810 frame scaled to w.
   o: { px, ps (person), cool, screen: 'dot' | 'lines' | null, seed, lectern } */
function drawStage(g, w, h, tv, o = {}) {
  const k = w / W; g.save(); g.scale(k, k * (h / w) / (H / W));
  const light = o.cool ? COOL : WARM, R = rng(hash('hall:' + (o.seed || 0)));
  let gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#07080A'); gr.addColorStop(.6, '#0E0C0B'); gr.addColorStop(1, '#090807');
  g.fillStyle = gr; g.fillRect(0, 0, W, H);
  gr = g.createRadialGradient(900, 320, 0, 900, 320, 820); gr.addColorStop(0, rgba(light, .15)); gr.addColorStop(1, rgba(light, 0));
  g.fillStyle = gr; g.fillRect(0, 0, W, H);
  // the hall: rows of heads in silhouette, far rows small and high, each row against a faint band of house light
  for (let row = 0; row < 9; row++) {
    const y = 286 + row * 25 + row * row * 2.7, hr = 4.4 + row * 1.95, gap = hr * 2.75;
    const band = g.createLinearGradient(0, y - hr * 3.2, 0, y + hr);
    band.addColorStop(0, rgba(light, 0)); band.addColorStop(1, rgba(light, .032 - row * .0025));
    g.fillStyle = band; g.fillRect(0, y - hr * 3.2, W, hr * 4.2);
    const aisle = 150 + row * 46;   // two aisles that open out towards the stage
    for (let x = -gap + R() * gap; x < W + gap; x += gap * (.8 + R() * .45)) {
      if (Math.abs(Math.abs(x - 760) - aisle) < hr * 2.2 || R() < .06) continue;
      const q = .85 + R() * .3, hy = y + (R() - .5) * hr * 1.1, hh = hr * q;
      g.fillStyle = rgba(light, .05 + .03 * R()); g.beginPath(); g.ellipse(x, hy - 1, hh * .84, hh, 0, 0, TAU); g.fill();
      g.fillStyle = '#050506'; g.beginPath(); g.ellipse(x, hy, hh * .8, hh, 0, 0, TAU); g.fill();
      g.beginPath(); g.ellipse(x, hy + hh * 2.1, hh * (1.75 + .4 * R()), hh * 1.35, 0, Math.PI, TAU); g.fill();
    }
  }
  // a screen on the side wall, seen at an angle
  if (o.screen) {
    g.fillStyle = '#0D1312'; g.strokeStyle = 'rgba(255,255,255,.08)'; g.lineWidth = 2;
    g.beginPath(); g.moveTo(36, 140); g.lineTo(318, 178); g.lineTo(318, 452); g.lineTo(36, 478); g.closePath(); g.fill(); g.stroke();
    if (o.screen === 'dot') {   // her slide: dark, one small warm dot the colour of a firefly
      g.globalCompositeOperation = 'lighter'; sprite(g, spriteOf(FLY), 184, 314, 54, .85); sprite(g, spriteOf(FLY), 184, 314, 150, .12);
      g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
    } else {
      g.fillStyle = 'rgba(220,226,220,.16)';
      for (let i = 0; i < 4; i++) g.fillRect(80, 220 + i * 44 + i * 1.5, 170 - i * 22, 10);
    }
  }
  // the stage floor and its lip, lit by the spot
  gr = g.createLinearGradient(0, 640, 0, H); gr.addColorStop(0, '#17120E'); gr.addColorStop(1, '#0B0908');
  g.fillStyle = gr; g.fillRect(0, 640, W, H - 640);
  g.fillStyle = rgba(light, .2); g.fillRect(0, 639, W, 2);
  const px = o.px ?? 560, ps = o.ps ?? 1, fy = 640 + 105 * ps + (1 - ps) * 40;
  gr = g.createLinearGradient(px + 40, -40, px - 10, fy);   // the cone, in the haze
  gr.addColorStop(0, rgba(light, .0)); gr.addColorStop(1, rgba(light, .07));
  g.fillStyle = gr; g.beginPath(); g.moveTo(px + 10, -40); g.lineTo(px + 120, -40); g.lineTo(px + 250 * ps, fy); g.lineTo(px - 250 * ps, fy); g.closePath(); g.fill();
  gr = g.createRadialGradient(px, fy, 0, px, fy, 270 * ps);   // the pool
  gr.addColorStop(0, rgba(light, .34)); gr.addColorStop(.5, rgba(light, .12)); gr.addColorStop(1, rgba(light, 0));
  g.save(); g.translate(px, fy); g.scale(1, .24); g.translate(-px, -fy); g.fillStyle = gr; g.fillRect(px - 300 * ps, fy - 300 * ps, 600 * ps, 600 * ps); g.restore();
  if (o.lectern) { g.fillStyle = rgba(light, .5); g.fillRect(px + 118 * ps, fy - 150 * ps, 64 * ps, 150 * ps); g.fillStyle = '#0B0908'; g.fillRect(px + 121 * ps, fy - 148 * ps, 64 * ps, 150 * ps); }
  const lift = o.lift ?? ease(seg(tv, .7, 1.8)) * (1 - .35 * ease(seg(tv, 2.6, 3.4))), turn = o.turn ?? ease(seg(tv, 1.4, 3.0));
  drawPerson(g, px + 3 * Math.sin(tv * 1.2), fy, ps, lift, turn, light);
  gr = g.createRadialGradient(W / 2, H / 2, H * .35, W / 2, H / 2, W * .72);   // vignette
  gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,.55)');
  g.fillStyle = gr; g.fillRect(0, 0, W, H);
  if (o.dim) { g.fillStyle = `rgba(0,0,0,${o.dim})`; g.fillRect(0, 0, W, H); }
  g.restore();
}

/* Two empty armchairs in a TV studio, a small table between them. */
function drawStudio(g, w, h, v) {
  const k = w / W; g.save(); g.scale(k, k);
  const light = v ? WARM : COOL;
  let gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, v ? '#120F0D' : '#0B0F14'); gr.addColorStop(1, '#08090A');
  g.fillStyle = gr; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 7; i++) {   // backdrop panels
    const x = 60 + i * 196; g.fillStyle = rgba(light, .035 + .02 * (i % 2)); g.fillRect(x, 70, 170, 470);
    g.fillStyle = rgba(light, .12); g.fillRect(x, 70, 170, 3);
  }
  gr = g.createRadialGradient(720, 640, 0, 720, 640, 520); gr.addColorStop(0, rgba(light, .2)); gr.addColorStop(1, rgba(light, 0));
  g.save(); g.translate(720, 640); g.scale(1, .3); g.translate(-720, -640); g.fillStyle = gr; g.fillRect(100, 100, 1240, 1100); g.restore();
  g.fillStyle = '#0A0B0C'; g.fillRect(0, 560, W, 4);
  const chair = (x, dir) => {
    g.save(); g.translate(x, 640); g.scale(dir, 1);
    const draw = () => {
      g.beginPath(); g.moveTo(-120, -40); g.lineTo(-150, -260); g.quadraticCurveTo(-150, -290, -110, -288); g.lineTo(-70, -280); g.lineTo(-50, -110); g.lineTo(110, -110); g.lineTo(120, -40); g.closePath(); g.fill();
      g.fillRect(-130, -150, 40, 110); g.fillRect(90, -150, 40, 110); g.fillRect(-110, -40, 12, 40); g.fillRect(100, -40, 12, 40);
    };
    g.save(); g.translate(2.5, -2); g.fillStyle = rgba(light, .32); draw(); g.restore();
    g.fillStyle = '#0D0E10'; draw(); g.restore();
  };
  chair(460, 1); chair(980, -1);
  g.fillStyle = rgba(light, .3); g.beginPath(); g.ellipse(720, 520, 70, 14, 0, 0, TAU); g.fill();
  g.fillStyle = '#0C0D0E'; g.fillRect(712, 522, 16, 118); g.beginPath(); g.ellipse(720, 518, 70, 13, 0, 0, TAU); g.fill();
  g.fillStyle = rgba(light, .45); g.fillRect(694, 486, 9, 26); g.fillRect(736, 490, 9, 22);
  g.restore();
}

/* A broadcast microphone on a desk, a lamp glowing behind. */
function drawMic(g, w, h, v) {
  const k = w / W; g.save(); g.scale(k, k);
  const light = v === 1 ? COOL : WARM;
  g.fillStyle = v === 2 ? '#0D0C0E' : '#100D0B'; g.fillRect(0, 0, W, H);
  let gr = g.createRadialGradient(1120, 250, 0, 1120, 250, 520); gr.addColorStop(0, rgba(light, .3)); gr.addColorStop(1, rgba(light, 0));
  g.fillStyle = gr; g.fillRect(0, 0, W, H);
  gr = g.createLinearGradient(0, 560, 0, H); gr.addColorStop(0, '#2A221C'); gr.addColorStop(1, '#120E0B');
  g.fillStyle = gr; g.beginPath(); g.moveTo(0, 600); g.lineTo(W, 560); g.lineTo(W, H); g.lineTo(0, H); g.closePath(); g.fill();
  g.fillStyle = rgba(light, .25); g.beginPath(); g.moveTo(0, 600); g.lineTo(W, 560); g.lineTo(W, 564); g.lineTo(0, 604); g.closePath(); g.fill();
  g.strokeStyle = '#1C1D1F'; g.lineWidth = 14; g.lineCap = 'round';
  g.beginPath(); g.moveTo(1500, 60); g.lineTo(1080, 190); g.lineTo(820, 170); g.stroke();
  g.save(); g.translate(760, 330); g.rotate(-.12);
  g.fillStyle = rgba(light, .35); g.beginPath(); g.roundRect(-62, -150, 128, 300, 60); g.fill();
  g.fillStyle = '#1E2022'; g.beginPath(); g.roundRect(-64, -148, 126, 298, 60); g.fill();
  g.strokeStyle = 'rgba(255,255,255,.07)'; g.lineWidth = 3;
  for (let y = -120; y < 40; y += 14) { g.beginPath(); g.moveTo(-52, y); g.lineTo(50, y); g.stroke(); }
  g.fillStyle = '#151618'; g.fillRect(-20, 150, 40, 70); g.restore();
  g.strokeStyle = 'rgba(200,205,210,.14)'; g.lineWidth = 5; g.beginPath(); g.arc(560, 360, 120, 0, TAU); g.stroke();
  g.fillStyle = 'rgba(30,32,34,.5)'; g.beginPath(); g.arc(560, 360, 118, 0, TAU); g.fill();
  g.restore();
}

/* A scanned notebook page: ruled lines and her handwriting, no legible words. */
function drawScan(g, w, h, v) {
  const R = rng(hash('scan:' + v));
  g.fillStyle = '#EAE2CE'; g.fillRect(0, 0, w, h);
  const gr = g.createRadialGradient(w / 2, h / 2, w * .2, w / 2, h / 2, w * .8); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(60,40,10,.18)');
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
  const step = h / 11;
  g.strokeStyle = 'rgba(70,110,170,.28)'; g.lineWidth = Math.max(.5, h / 260);
  for (let y = step * 1.5; y < h; y += step) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
  g.strokeStyle = 'rgba(190,70,70,.3)'; g.beginPath(); g.moveTo(w * .14, 0); g.lineTo(w * .14, h); g.stroke();
  g.strokeStyle = 'rgba(30,40,70,.72)'; g.lineWidth = Math.max(.6, h / 140); g.lineJoin = g.lineCap = 'round';
  for (let y = step * 1.5 + step * .9; y < h - step * .5; y += step) {
    if (R() < .15) continue;
    let x = w * .18; const end = w * (.62 + R() * .32);
    g.beginPath(); g.moveTo(x, y - step * .2);
    while (x < end) {
      const wl = step * (.2 + R() * .35);
      g.quadraticCurveTo(x + wl * .3, y - step * (.35 + R() * .5), x + wl * .6, y - step * .1);
      x += wl; if (R() < .18) { x += step * .35; g.moveTo(x, y - step * .2); }
    }
    g.stroke();
  }
}

/* ================= her folder: the window's layout ================= */
const WIN = { x: 160, y: 36, bar: 38, contentH: 552 };
const COLS = 6, CELL_W = 180, CELL_H = 150, PADX = 20, PADY = 6;
const tileXY = i => ({ x: PADX + (i % COLS) * CELL_W, y: PADY + Math.floor(i / COLS) * CELL_H });   // grid coords
const scrollAt = t => 150 * ease(seg(t, 6.0, 10.2));
const HERO = FILES.findIndex(f => f.kind === 'talk');
const GRAB = 14;                                   // the tile the cursor grabs the selection by
const TALK_PAUSE = 3.6;
const HERO_LOOK = { screen: 'dot', px: 1010, ps: .9 };   // her, on the right third, clear of the caption; the slide on the left
function heroRect(t) { const p = tileXY(HERO); return { x: WIN.x + p.x + 10, y: WIN.y + WIN.bar + p.y + 18 - scrollAt(t), w: 160, h: 90 }; }

/* ---------- the camera ---------- */
const camAt = (cx, cy, s) => ({ cx, cy, s });
const mix = (a, b, k) => ({ cx: lerp(a.cx, b.cx, k), cy: lerp(a.cy, b.cy, k), s: Math.exp(lerp(Math.log(a.s), Math.log(b.s), k)) });
const toScreen = (c, x, y) => ({ x: W / 2 + (x - c.cx) * c.s, y: H / 2 + (y - c.cy) * c.s });
const camCSS = c => `translate(${(W / 2 - c.cx * c.s).toFixed(3)}px, ${(H / 2 - c.cy * c.s).toFixed(3)}px) scale(${c.s.toFixed(5)})`;
const ID = camAt(W / 2, H / 2, 1);
const pushed = (c, k) => ({ ...c, s: c.s * k });

/* Shots 1-3, the folder's camera: the talk tile fills the frame, then a pull-back that keeps it anchored. */
const winCam = t => camAt(720, 405, lerp(1, 1.03, ease(seg(t, 5, 10))));
function camF(t) {
  const r = heroRect(t), c = { x: r.x + 80, y: r.y + 45 }, s0 = (W / 160) * lerp(1, 1.03, ease(seg(t, 0, 5)));
  if (t < 5) return camAt(c.x, c.y, s0);
  const w = winCam(t), k = ease(seg(t, 5, 6.6));
  if (k >= 1) return w;
  const s = Math.exp(lerp(Math.log(s0), Math.log(w.s), k)), P = toScreen(w, c.x, c.y);
  return camAt(c.x - (lerp(720, P.x, k) - 720) / s, c.y - (lerp(405, P.y, k) - 405) / s, s);
}
const SLIDE = [11.5, 12.4], SLIDE_X = 1500;           // the folder window and its desktop slide away left; the field comes in
const slideAt = t => SLIDE_X * ease(seg(t, ...SLIDE));
/* Shots 3-5, the field's camera (page A). */
function camA(t) {
  if (t < 15) return ID;
  if (t < 19) return camAt(720, 405, lerp(1, 1.03, ease(seg(t, 15, 19))));
  return camAt(720, 405, lerp(1.03, 1.06, ease(seg(t, 19, 24))));
}

/* ================= the field: drifters, the 412 fireflies, the homes, the mark ================= */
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
const FLASH = 22.4;                   // the mark lights once as it forms
/* Dot i of the mark at t, centred (cx, cy), size css px (56 = the logo's own box). */
function faceDot(i, t, cx, cy, size) {
  const d = FACE[i], k = size / 56;
  const ux = d.ux + Math.sin(t / 10 * TAU + d.seedA) * 1.5, uy = d.uy + Math.cos(t / 10 * TAU + d.seedB) * 1.5;
  const b = flash((t - FLASH) * 1000);
  return { x: cx + ux * d.scale * k, y: cy + uy * d.scale * k, d: 2 * d.r * (1 + .3 * b) * k, a: .55 + .45 * b, img: spriteOf(d.color) };
}
function drawFace(ctx, t, cx, cy, size, a) {
  if (a <= 0) return;
  ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 24; i++) { const d = faceDot(i, t, cx, cy, size); sprite(ctx, d.img, d.x, d.y, d.d, d.a * a); }
  ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
}

/* 24 calm drifters on the field, periodic in the loop. */
const DRIFT = (() => {
  const r = rng(hash('loop:drift')), out = [];
  for (let i = 0; i < 24; i++) {
    const col = i % 6, row = Math.floor(i / 6);
    out.push({ bx: 150 + col * 228 + (r() - .5) * 140, by: 110 + row * 165 + (r() - .5) * 100,
      ax1: 26 + r() * 40, px1: r() * TAU, ay1: 18 + r() * 30, py1: r() * TAU, ax2: 8 + r() * 14, px2: r() * TAU, ay2: 6 + r() * 12, py2: r() * TAU, k1: r() < .5 ? 1 : -1 });
  }
  return out;
})();
function driftAt(i, t) {
  const d = DRIFT[i], w = TAU * t / V3_LOOP;
  return { x: d.bx + d.ax1 * Math.sin(d.k1 * w + d.px1) + d.ax2 * Math.sin(2 * w + d.px2), y: d.by + d.ay1 * Math.sin(d.k1 * w + d.py1) + d.ay2 * Math.cos(3 * w + d.py2) };
}

const DROP = { x: 720, y: 405 };                   // where the stack is let go: the middle of the field
const RELEASE = 13.6, BURST = 14.9, FLIGHT4 = 1.3;
const FACE_AT = { x: 720, y: 405, size: 220 };     // the mark in shot 5 (A page coords)
const HOME = [{ x: 430, y: 515, R: 36 }, { x: 720, y: 540, R: 60 }, { x: 1010, y: 515, R: 40 }];   // Instructions, Knowledge, Skills
const LIFT = [19.3, 20.4], GATHER = [20.0, 21.7], FLIGHT5 = 1.4;
// lifting, the homes also spread apart, so their fireflies come into the mark from every side
const homeAt = (h, t) => { const k = ease(seg(t, ...LIFT)); return { x: lerp(HOME[h].x, 720 + (HOME[h].x - 720) * 1.45, k), y: HOME[h].y - lerp(0, h === 1 ? -20 : 150, k) }; };
const LABEL_Y = 612;                               // the three labels share one line under the homes
const FLIES = (() => {
  const r = rng(hash('loop:flies:v3')), flies = [];
  const homes = []; for (let i = 0; i < 412; i++) homes.push(i < 46 ? 0 : i < 96 ? 2 : 1);
  for (let i = homes.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [homes[i], homes[j]] = [homes[j], homes[i]]; }
  for (let i = 0; i < 412; i++) {
    const h = homes[i], a = r() * TAU, rr = 15 * Math.sqrt(r()), a2 = r() * TAU, r2 = Math.sqrt(r());
    const kx = Math.cos(a) * rr, ky = Math.sin(a) * rr, hx = Math.cos(a2) * r2 * HOME[h].R, hy = Math.sin(a2) * r2 * HOME[h].R * .55;
    const to = { x: HOME[h].x + hx - DROP.x, y: HOME[h].y + hy - DROP.y }, L = Math.hypot(to.x, to.y);
    const bend = (h === 0 ? -1 : h === 2 ? 1 : (r() < .5 ? -1 : 1)) * (.7 + .5 * r()), ca = Math.cos(bend), sa = Math.sin(bend);
    const tan = { x: (to.x * ca - to.y * sa) / L, y: (to.x * sa + to.y * ca) / L };
    const ga = r() * TAU;
    flies.push({ h, kx, ky, hx, hy, tan, launch: BURST + 1.5 * Math.pow(r(), 1.15), ph1: r() * TAU, ph2: r() * TAU,
      dot: Math.floor(r() * 24), ox: (r() - .5) * 6, oy: (r() - .5) * 6, leave: GATHER[0] + (GATHER[1] - GATHER[0]) * r(), gtan: { x: Math.cos(ga), y: Math.sin(ga) } });
  }
  return flies;
})();
const atHome = (f, t) => { const c = homeAt(f.h, t); return { x: c.x + f.hx + 3 * Math.sin(t * .9 + f.ph1), y: c.y + f.hy + 2 * Math.cos(t * .7 + f.ph2) }; };
const faceIn = t => ease(seg(t, 20.8, 22.4));

function drawField(ctx, t) {
  const F = spriteOf(FLY);
  // the drifters: calm on the field, then each to its own dot of the mark (shot 5)
  const fi = faceIn(t);
  ctx.globalCompositeOperation = 'source-over';
  for (let i = 0; i < 24; i++) {
    const p = driftAt(i, t), m = ease(seg(t, 20.0 + .04 * i, 22.4 + .04 * i)), d = faceDot(i, t, FACE_AT.x, FACE_AT.y, FACE_AT.size);
    solid(ctx, lerp(p.x, d.x, m), lerp(p.y, d.y, m), 1.8, .32 * (1 - fi));
  }
  // the knot: the dropped stack, folded into light (13.6-14.9), then the burst
  if (t >= RELEASE && t < BURST + 1.6) {
    const kin = ease(seg(t, RELEASE, RELEASE + .5)), breathe = 1 + .06 * Math.sin((t - RELEASE) * 5);
    ctx.globalCompositeOperation = 'lighter';
    sprite(ctx, F, DROP.x, DROP.y, 130 * kin * breathe, .22 * kin * (1 - seg(t, BURST, BURST + 1.2)));
    for (const f of FLIES) {
      if (t >= f.launch) continue;
      const sp = lerp(2.2, 1, kin) * breathe;   // the stack's files fall in from a little wider, into a soft knot
      sprite(ctx, F, DROP.x + f.kx * sp, DROP.y + f.ky * sp, 7, .1 * kin);
    }
  }
  // the flights home (shot 4), the homes (4-5), the gather into the mark (5)
  const filled = [0, 0, 0], total = [0, 0, 0];
  for (const f of FLIES) {
    total[f.h]++;
    if (t < f.launch) continue;
    const u4 = (t - f.launch) / FLIGHT4;
    if (u4 < 1) {
      const p = flightAt({ x: DROP.x + f.kx, y: DROP.y + f.ky }, f.tan, atHome(f, f.launch + FLIGHT4), u4), s = seg(u4, .55, 1);
      ctx.globalCompositeOperation = 'lighter'; sprite(ctx, F, p.x, p.y, lerp(15, 8, s), lerp(.8, .4, s) * seg(u4, 0, .06));
      continue;
    }
    if (t < f.leave) {
      filled[f.h]++;
      const p = atHome(f, t);
      ctx.globalCompositeOperation = 'lighter'; sprite(ctx, F, p.x, p.y, 8, .4);
      continue;
    }
    const u = (t - f.leave) / FLIGHT5;
    if (u >= 1) continue;
    const d = faceDot(f.dot, t, FACE_AT.x, FACE_AT.y, FACE_AT.size), to = { x: d.x + f.ox, y: d.y + f.oy };
    const p = flightAt(atHome(f, f.leave), f.gtan, to, u), lit = (1 - seg(u, .72, 1));
    ctx.globalCompositeOperation = 'lighter'; sprite(ctx, F, p.x, p.y, lerp(8, 14, seg(u, 0, .25)), lerp(.4, .75, seg(u, 0, .25)) * lit);
  }
  ctx.globalCompositeOperation = 'lighter';
  for (let h = 0; h < 3; h++) {
    const k = filled[h] / total[h], c = homeAt(h, t);
    sprite(ctx, F, c.x, c.y, HOME[h].R * 5.2 * (.6 + .4 * k), .2 * k);
  }
  ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
  drawFace(ctx, t, FACE_AT.x, FACE_AT.y, FACE_AT.size, fi);
}

/* ================= the scene ================= */
const $ = s => document.querySelector(s);
const frameA = $('#A'), frameB = $('#B'), fx = $('#fx'), cursor = $('#cursor'), title = $('#title'), end = $('#end'), dark = $('#dark'), credit = $('#credit');
const finder = $('#finder'), desk = $('#desk'), win = $('#win'), grid = $('#grid'), wtitle = $('#wtitle'), player = $('#player'), pfill = $('#player .fill'), pknob = $('#player .knob'), ptime = $('#ptime');
const pauseMark = $('#pause'), stack = $('#stack'), badge = $('#stack .badge'), homes = [...document.querySelectorAll('#homes span')];
const DPR = () => window.devicePixelRatio || 1;
let A, B, M, TILES, heroCv;
const K = {};   // the scene's own last-set values (see put)

const KILL = `*, *::before, *::after { transition: none !important; animation: none !important; caret-color: transparent !important; }
  html, body { background: #0B1410 !important; scrollbar-width: none; } ::-webkit-scrollbar { display: none; }`;
/* Video-only: page A is only its firefly sky (no menu, Sketcher, header, handle, home, notes, drop overlay). */
const VIDEO_A = `body > :not(#sky) { display: none !important; }`;
/* Video-only: page B is only the mark and Talk (no name, description, switch, capability map, top links). */
const VIDEO_B = `.top, #name, #desc, #views > .switch, #profile, #dna, #not-yet, #talk-err { display: none !important; }
  #talk-form { position: static !important; transform: none !important; width: 100% !important; margin-top: 14px; }
  #talk-box::placeholder { color: transparent !important; }
  .fake-focus { outline: none !important; border-color: rgba(216,242,106,.5) !important; box-shadow: 0 0 18px rgba(216,242,106,.16) !important; }
  .ul { background: linear-gradient(rgba(216,242,106,.85), rgba(216,242,106,.85)) 0 100% / 0% 1.5px no-repeat; padding-bottom: 1px; }`;
const loaded = f => new Promise(res => { if (f.contentDocument && f.contentDocument.readyState === 'complete' && f.contentDocument.body && f.contentDocument.body.children.length) res(); else f.addEventListener('load', () => res(), { once: true }); });
const style = (doc, css) => doc.head.append(Object.assign(doc.createElement('style'), { textContent: css }));

function canvasOf(cssW, cssH, scale, draw) {
  const cv = document.createElement('canvas'); cv.width = Math.round(cssW * scale); cv.height = Math.round(cssH * scale);
  cv.style.width = cssW + 'px'; cv.style.height = cssH + 'px'; draw(cv.getContext('2d'), cv.width, cv.height); return cv;
}
const STAGES = { 1: { px: 820, ps: .62, screen: 'lines', seed: 1, lectern: true, lift: .2, turn: .5 }, 2: { px: 700, ps: .8, cool: true, seed: 2, lift: .9, turn: .2 },
  3: { px: 600, ps: .55, seed: 3, lectern: true, lift: .1, turn: .8 }, 4: { px: 920, ps: .7, cool: true, screen: 'lines', seed: 4, lift: .6, turn: .4 }, 5: { px: 500, ps: .5, seed: 5, lift: .3, turn: 1 } };

function buildFolder() {
  const S = DPR() * 2;
  TILES = FILES.map((f, i) => {
    const el = document.createElement('div'); el.className = f.kind === 'talk' ? 'tile hero' : 'tile';
    const p = tileXY(i); el.style.left = p.x + 'px'; el.style.top = p.y + 'px';
    const sel = Object.assign(document.createElement('div'), { className: 'sel' });
    const thumb = Object.assign(document.createElement('div'), { className: 'thumb' });
    let inner;
    if (f.kind === 'talk') { inner = heroCv = document.createElement('canvas'); heroCv.style.width = '160px'; heroCv.style.height = '90px'; }
    else if (f.kind === 'stage') inner = canvasOf(160, 90, S, (g, w, h) => drawStage(g, w, h, 2, STAGES[f.v]));
    else if (f.kind === 'studio') inner = canvasOf(160, 90, S, (g, w, h) => drawStudio(g, w, h, f.v));
    else if (f.kind === 'mic') inner = canvasOf(160, 90, S, (g, w, h) => drawMic(g, w, h, f.v));
    else if (f.kind === 'scan') inner = canvasOf(128, 92, S, (g, w, h) => drawScan(g, w, h, f.v));
    else if (f.kind === 'cover') {
      const b = BOOKS[f.v]; inner = Object.assign(document.createElement('div'), { className: 'cover' });
      inner.style.background = b.bg; inner.style.color = b.ink;
      inner.append(Object.assign(document.createElement('b'), { textContent: b.title }), Object.assign(document.createElement('small'), { textContent: NAME }));
    } else inner = Object.assign(document.createElement('div'), { className: 'doc ' + f.name.split('.').pop() });
    if (inner.tagName === 'CANVAS') inner.className = f.kind === 'scan' ? 'scan' : 'vid';
    thumb.append(inner);
    const name = Object.assign(document.createElement('div'), { className: 'name' }), span = Object.assign(document.createElement('span'), { textContent: f.name });
    name.append(span); el.append(sel, thumb, name); grid.append(el);
    const col = i % COLS, row = Math.floor(i / COLS);
    return { el, sel, thumb, name, span, x: p.x, y: p.y, cx: p.x + 90, cy: p.y + 58, ripple: .4 * (col / 5 + row / 6) / 2, k: {} };
  });
  // the drag image: the paused talk, a book, a page (no legible type: only the badge is text)
  const still = canvasOf(96, 54, DPR() * 2, (g, w, h) => drawStage(g, w, h, TALK_PAUSE, { ...HERO_LOOK, dim: .1 }));
  const cover = canvasOf(40, 60, DPR() * 2, (g, w, h) => {
    g.fillStyle = BOOKS[1].bg; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(243,231,218,.75)';
    g.fillRect(w * .16, h * .14, w * .6, h * .07); g.fillRect(w * .16, h * .25, w * .38, h * .07); g.fillRect(w * .16, h * .86, w * .4, h * .03);
  });
  const page = canvasOf(44, 58, DPR() * 2, (g, w, h) => {
    g.fillStyle = '#E9EBE4'; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(40,48,44,.3)';
    for (let y = h * .2; y < h * .85; y += h * .09) g.fillRect(w * .15, y, w * .7, h * .025);
  });
  still.style.cssText += ';left:-66px;top:-30px;transform:rotate(-4deg)';
  page.style.cssText += ';left:6px;top:-40px;transform:rotate(5deg)';
  cover.style.cssText += ';left:-22px;top:-34px;transform:rotate(1deg)';
  stack.prepend(page, still, cover);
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
  const ex = EXCHANGES.map((e, k) => {
    const you = Object.assign(doc.createElement('div'), { className: 'you', textContent: e.q });
    const reply = doc.createElement('div');
    const md = Object.assign(doc.createElement('div'), { className: 'md' }), mdP = doc.createElement('p'); md.append(mdP);
    const where = Object.assign(doc.createElement('details'), { className: 'where' });
    const sum = Object.assign(doc.createElement('summary'), { textContent: 'Where from' });
    const bq = doc.createElement('blockquote'), passage = doc.createElement('p'), cite = Object.assign(doc.createElement('cite'), { textContent: e.cite });
    let ul = null;
    if (k === 2 && e.passage.endsWith(UNDERLINED)) {   // video-only: the underline that draws under the line that answers
      ul = Object.assign(doc.createElement('span'), { className: 'ul', textContent: UNDERLINED });
      passage.append(e.passage.slice(0, -UNDERLINED.length), ul);
    } else passage.textContent = e.passage;
    bq.append(passage, cite); where.append(sum, bq); reply.append(md, where);
    return { you, reply, md, mdP, where, sum, passage, cite, ul, a: e.a };
  });
  const b = { doc, q, logo, log, box, form, ex, key: {} };
  // Measure the layouts the camera frames, once, with everything in: the three exchanges, the last Where from open.
  const lr = logo.getBoundingClientRect(), formR = form.getBoundingClientRect();
  form.hidden = true;
  for (const e of ex) { log.append(e.you, e.reply); e.mdP.textContent = e.a; }
  const ink = el => { const r = doc.createRange(); r.selectNodeContents(el); return r.getBoundingClientRect(); };
  const box3 = (e) => ({ youTop: e.you.getBoundingClientRect().top, mdTop: ink(e.mdP).top, whereBottom: ink(e.sum).bottom });
  const closed = ex.map(box3), sumR = ex[2].sum.getBoundingClientRect();
  ex[2].where.open = true;
  const e3 = ex[2], rs = [ink(e3.mdP), ink(e3.sum), ink(e3.passage), ink(e3.cite)];
  M = {
    logo: { x: lr.left + lr.width / 2, y: lr.top + lr.height / 2, top: lr.top }, formBottom: formR.bottom, ex: closed,
    log: (r => ({ left: r.left, right: r.right }))(log.getBoundingClientRect()), citeBottom: rs[3].bottom,
    sum3: { left: sumR.left, top: sumR.top, height: sumR.height },
    proof: { left: Math.min(...rs.map(r => r.left)), right: Math.max(...rs.map(r => r.right)), top: rs[0].top, bottom: Math.max(...rs.map(r => r.bottom)) },
  };
  window.__M = M;
  e3.where.open = false;
  for (const e of ex) { e.you.remove(); e.reply.remove(); e.mdP.textContent = ''; }
  form.hidden = false;
  ptime.style.fontFamily = doc.defaultView.getComputedStyle(e3.passage).fontFamily;   // 14:20 in the same type as [14:20]
  return b;
}

/* Only touch the DOM when a value changes: cheap frames, and any frame order gives the same page. */
function put(store, k, v, apply) { if (store[k] !== v) { store[k] = v; apply(v); } }

/* The chat (shots 6-8): three questions type, send and get their answers; the last Where from opens. */
const EX_T = [
  { focus: 24.9, type: [25.0, 26.4], sent: 26.5, ans: [27.0, 28.4], where: 28.55, dim: [31.0, 31.6] },
  { focus: 31.5, type: [31.7, 32.9], sent: 33.0, ans: [33.4, 34.6], where: 34.75, dim: [37.0, 37.6] },
  { focus: 37.4, type: [37.6, 38.7], sent: 38.8, ans: [39.1, 40.2], where: 40.35, dim: null },
];
const OPEN = 40.6, UNDERLINE = [41.0, 41.3];
function renderB(t) {
  const b = B, k = b.key;
  const cur = EX_T.findIndex(e => t >= e.focus - .5 && t < e.sent);   // the exchange being typed, if any
  const e = EX_T[cur];
  put(k, 'tbox', e && t >= e.type[0] ? typed(EXCHANGES[cur].q, t, ...e.type) : '', v => { b.box.value = v; });
  put(k, 'tfocus', !!e && t >= e.focus, v => b.box.classList.toggle('fake-focus', v));
  const formA = !e ? 0 : cur === 0 ? 1 : seg(t, e.focus - .5, e.focus - .1);
  put(k, 'form', formA.toFixed(3), v => { b.form.hidden = +v === 0; b.form.style.opacity = v; });
  EX_T.forEach((x, i) => {
    const X = b.ex[i];
    put(k, 'sent' + i, t >= x.sent, v => { if (v) b.log.append(X.you); else X.you.remove(); });
    const n = t < x.ans[0] ? -1 : Math.round(X.a.length * seg(t, ...x.ans));
    put(k, 'reply' + i, n, v => { if (v < 0) X.reply.remove(); else { X.mdP.textContent = X.a.slice(0, v); if (!X.reply.isConnected) X.you.after(X.reply); } });
    put(k, 'where' + i, t < x.where ? 0 : seg(t, x.where, x.where + .3).toFixed(3), v => { X.where.hidden = +v === 0; X.where.style.opacity = v; });
    if (i === 2) return;
    // earlier exchanges dim to 35 % as the next one comes; once the source opens they leave with the camera
    const out = i === 0 ? seg(t, 37.3, 38.3) : seg(t, OPEN, OPEN + .6);   // exchange 1 leaves as the thread scrolls (shot 8)
    const dim = lerp(1, .35, ease(seg(t, ...x.dim))) * (1 - ease(out));
    put(k, 'dim' + i, dim.toFixed(3), v => { X.you.style.opacity = v; X.reply.style.opacity = v; });
  });
  // the last one: Where from opens on the click, the question and answer dim so the passage leads, the underline draws
  const L = b.ex[2];
  put(k, 'youA', lerp(1, .35, ease(seg(t, OPEN, OPEN + .5))).toFixed(3), v => { L.you.style.opacity = v; });
  put(k, 'open', t >= OPEN, v => { L.where.open = v; });
  put(k, 'mdA', lerp(1, .35, ease(seg(t, OPEN, OPEN + .5))).toFixed(3), v => { L.md.style.opacity = v; });
  put(k, 'ul', (100 * ease(seg(t, ...UNDERLINE))).toFixed(1), v => { L.ul.style.backgroundSize = `${v}% 1.5px`; });
}

/* The chat's camera, page coords of B. */
const faceScreen = FACE_AT.size * 1.06;              // the mark's screen size at the match cut (A's camera at 24 s)
const S6 = 1.9;
function framesB() {
  const match = camAt(M.logo.x, M.logo.y, faceScreen / 112);
  const f6 = camAt(720, M.logo.top + (405 - 130) / S6, S6);
  const bottomAt = (y, s, at = 585) => Math.max(f6.cy, y - (at - 405) / s);
  const f7 = camAt(720, bottomAt(M.ex[1].whereBottom, S6), S6);
  // shot 8: in until the thread's column just fits the frame (exchange 1 is above it), then down onto the last
  // question, its answer and the open source, their middle at y 330 (clear of the caption)
  const s8 = Math.min(2.3, .95 * W / (M.log.right - M.log.left)), cx = (M.log.left + M.log.right) / 2;
  const f8 = camAt(cx, bottomAt(M.ex[2].whereBottom, s8), s8);
  const proof = camAt(cx, (M.ex[2].youTop + M.citeBottom) / 2 + (405 - 330) / s8, s8);
  return { match, f6, f7, f8, proof };
}
let FB;
function camB(t) {
  const { match, f6, f7, f8, proof } = FB;
  const c6 = u => pushed(mix(match, f6, ease(seg(u, 24, 25.4))), lerp(1, 1.03, ease(seg(u, 25.4, 31))));
  if (t < 31) return c6(t);
  const c7 = u => pushed(mix(c6(31), f7, ease(seg(u, 31, 32.4))), lerp(1, 1.03, ease(seg(u, 32.4, 37))));
  if (t < 37) return c7(t);
  const c8 = mix(c7(37), f8, ease(seg(t, 37, 38.4)));
  return pushed(mix(c8, proof, ease(seg(t, OPEN, 42.0))), lerp(1, 1.03, ease(seg(t, 42.0, 45))));
}

/* The cursor per shot. scr: screen coords; else page coords of B. */
function grabScreen(t) { const p = TILES[GRAB]; return toScreen(camF(t), WIN.x + p.cx, WIN.y + WIN.bar + p.cy - scrollAt(t)); }
function cursorAt(t) {
  if (t >= 10.15 && t < 14.6) {
    const g = grabScreen(Math.min(t, 10.9)), a = ease(seg(t, 10.15, 10.85));
    let p = { x: lerp(1200, g.x, a), y: lerp(760, g.y, a) };
    if (t > SLIDE[0]) {   // carrying the stack to the middle of the field, on a gentle arc
      const m = ease(seg(t, SLIDE[0], 13.35));
      p = { x: lerp(g.x, DROP.x, m), y: lerp(g.y, DROP.y, m) - Math.sin(m * Math.PI) * 40 };
    }
    if (t > 13.75) { const m = ease(seg(t, 13.75, 14.6)); p.x = lerp(p.x, 1260, m); p.y = lerp(p.y, 900, m); }
    return { ...p, scr: true };
  }
  if (t >= 40.0 && t < 41.9) {
    const r = M.sum3, target = { x: r.left + 30, y: r.top + r.height / 2 + 1 };
    const k = ease(seg(t, 40.0, 40.5)), p = { x: lerp(target.x + 120, target.x, k), y: lerp(target.y + 70, target.y, k) };
    if (t > 40.9) { const m = ease(seg(t, 40.9, 41.9)); p.x += 260 * m; p.y += 150 * m; }
    return { ...p, down: t >= OPEN - .05 && t < OPEN + .05 };
  }
  return null;
}

function sizeCanvas(cv, cssW, cssH, scale) {
  const w = Math.round(cssW * scale), h = Math.round(cssH * scale);
  if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
  const ctx = cv.getContext('2d'); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, w, h); ctx.setTransform(scale, 0, 0, scale, 0, 0);
  ctx.fillStyle = FLY; return ctx;
}
const step = s => Math.ceil(Math.min(3, s) * 2) / 2;   // backing resolution in 0.5 steps of the zoom

/* Shots 1-3: the talk, the folder, the selection, the fold. */
function renderFolder(t) {
  const on = t < SLIDE[1] + .05;
  put(K, 'finder', on, v => { finder.style.display = desk.style.display = v ? '' : 'none'; });
  if (!on) return;
  const c = camF(t);
  finder.style.transform = `translateX(${(-slideAt(t)).toFixed(2)}px) ${camCSS(c)}`;
  desk.style.transform = `translateX(${(-slideAt(t)).toFixed(2)}px)`;
  // while the talk fills the frame, only its tile is drawn: no window chrome or shadow blown up to many thousand px
  put(K, 'zoomed', t < 5, v => { win.classList.toggle('zoomed', v); });
  const sc = scrollAt(t);
  grid.style.transform = `translateY(${(-sc).toFixed(2)}px)`;
  put(K, 'wtitle', (1 - seg(t, SLIDE[0], SLIDE[0] + .4)).toFixed(3), v => { wtitle.style.opacity = v; });
  // the talk: playing, then paused at 14:20 (the picture holds and dims 10 %); it stays the tile's thumbnail
  // two backing sizes only (full-frame while zoomed, 2x after): resizing a 2000 px canvas every frame crashed Chrome
  const cssW = 160, scale = c.s > 2 ? 2000 / cssW : DPR() * 2;
  if (heroCv.width !== Math.round(cssW * scale)) { heroCv.width = Math.round(cssW * scale); heroCv.height = Math.round(90 * scale); }
  const hg = heroCv.getContext('2d'); hg.setTransform(1, 0, 0, 1, 0, 0);
  drawStage(hg, heroCv.width, heroCv.height, Math.min(t, TALK_PAUSE), { ...HERO_LOOK, dim: .1 * seg(t, TALK_PAUSE, TALK_PAUSE + .15) });
  put(K, 'heroR', (3 * seg(t, 5, 6)).toFixed(2), v => { heroCv.style.borderRadius = v + 'px'; });
  // ⌘A: the selection ripples top left to bottom right (400 ms); the cursor grabs; the tiles fold under it
  const G = { x: TILES[GRAB].cx, y: TILES[GRAB].cy }, maxD = 900;
  const nameA = 1 - seg(t, 10.9, 11.1);
  for (const T of TILES) {
    const vis = T.y + CELL_H - sc > 0 && T.y - sc < WIN.contentH;
    put(T.k, 'vis', vis, v => { T.el.style.visibility = v ? '' : 'hidden'; });
    if (!vis) continue;
    const s = seg(t, 10.2 + T.ripple, 10.2 + T.ripple + .1);
    put(T.k, 'sel', (s * nameA).toFixed(3), v => { T.sel.style.opacity = v; });
    put(T.k, 'pill', s > .5, v => { T.span.style.background = v ? 'rgba(43,108,226,.92)' : ''; T.span.style.color = v ? '#fff' : ''; });
    put(T.k, 'name', nameA.toFixed(3), v => { T.name.style.opacity = v; });
    const dn = Math.hypot(G.x - T.cx, G.y - T.cy) / maxD, f = ease(seg(t, 10.95 + .3 * dn, 11.35 + .3 * dn));
    put(T.k, 'fold', f.toFixed(4), v => {
      T.thumb.style.transform = +v ? `translate(${((G.x - T.cx) * v).toFixed(2)}px, ${((G.y - T.cy) * v).toFixed(2)}px) scale(${(1 - .7 * v).toFixed(3)})` : '';
      T.thumb.style.opacity = (1 - seg(+v, .6, 1)).toFixed(3);
    });
  }
}

/* The v3 story at its own time t (0-50 s); T is the v4 time (the player bar comes in after the push, 7.0-7.4 s). */
function renderV3(t, T) {
  renderFolder(t);
  renderB(t);
  // shot 1: the player bar (only the time, from the pause on) and the pause mark
  const pa = (1 - seg(t, 5.0, 5.4)) * seg(T, OPENING, OPENING + .4);
  put(K, 'player', pa.toFixed(3), v => { player.style.display = +v ? '' : 'none'; player.style.opacity = v; });
  const prog = (14 * 60 + 20 - (TALK_PAUSE - Math.min(t, TALK_PAUSE))) / (38 * 60 + 5) * 100;
  pfill.style.width = prog.toFixed(3) + '%'; pknob.style.left = prog.toFixed(3) + '%';
  put(K, 'ptime', seg(t, TALK_PAUSE, TALK_PAUSE + .15).toFixed(3), v => { ptime.style.opacity = v; });
  put(K, 'pause', (t >= TALK_PAUSE && t < TALK_PAUSE + .6 ? fade(t, TALK_PAUSE, TALK_PAUSE + .6, .1) : 0).toFixed(3), v => { pauseMark.style.display = +v ? '' : 'none'; pauseMark.style.opacity = v; });

  // pages: A (the field) slides in at 11.5-12.4 and is bare again in shot 9; B dissolves in at the match cut (24.0-24.25), out at 45.0-45.4
  const bA = t < 24 || t >= 45.4 ? 0 : t < 24.25 ? ease(seg(t, 24, 24.25)) : t >= 45 ? 1 - ease(seg(t, 45, 45.4)) : 1;
  const aOn = (t >= SLIDE[0] && bA < 1) || t >= 45;
  frameB.style.visibility = bA > 0 ? 'visible' : 'hidden';
  frameB.style.opacity = bA.toFixed(4);
  frameA.style.visibility = aOn ? 'visible' : 'hidden';
  const cA = t < 45 ? camA(Math.min(t, 24)) : ID, cB = t < 45.4 ? camB(Math.max(t, 24)) : camB(45);
  const ax = t < SLIDE[1] ? SLIDE_X - slideAt(t) : 0;
  frameA.style.transform = `translateX(${ax.toFixed(2)}px) ${camCSS(cA)}`; frameB.style.transform = camCSS(cB);
  window.__cam = { A: cA, B: cB, bA };
  // A's sky (shots 3-5)
  const sky = sizeCanvas(A.sky, W, H, DPR() * step(cA.s));
  if (aOn && t < 24.3) drawField(sky, t);
  // the homes' dim labels (shot 4)
  const la = .45 * Math.min(seg(t, 15.6, 16.2), 1 - seg(t, 19.0, 19.5));
  put(K, 'homes', la.toFixed(3), v => { for (const s of homes) { s.style.display = +v ? '' : 'none'; s.style.opacity = v; } });
  if (la > 0) homes.forEach((s, h) => { const p = toScreen(cA, homeAt(h, t).x, LABEL_Y); s.style.transform = `translate(${(p.x + ax).toFixed(2)}px, ${p.y.toFixed(2)}px)`; });
  // B's logo canvas: the same mark, 112 css (shots 6-8)
  const lg = sizeCanvas(B.logo, 112, 112, DPR() * step(cB.s));
  if (bA > 0) drawFace(lg, t, 56, 56, 112, 1);
  // shot 9: her mark alone on the field; at 48 s its fireflies loosen and drift outward into the dark by 49.8 s
  const f = sizeCanvas(fx, W, H, DPR());
  if (t >= 45) {
    const a = ease(seg(t, 45, 45.5)), m = ease(seg(t, 48, 49.8));
    f.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 24; i++) {
      const d = faceDot(i, t, 720, 360, 180), j = FACE[i], dx = d.x - 720, dy = d.y - 360, L = Math.hypot(dx, dy) || 1, out = (140 + 160 * ((j.seedA / 6.28 + j.seedB / 6.28) % 1)) * m;
      sprite(f, d.img, d.x + dx / L * out, d.y + dy / L * out, d.d * (1 - .45 * m), d.a * a * Math.pow(1 - m, 1.3));
    }
    f.globalCompositeOperation = 'source-over'; f.globalAlpha = 1;
  }
  // the cursor, and the stack it drags (shot 3)
  const cu = cursorAt(t);
  if (cu) {
    const sp = cu.scr ? { x: cu.x, y: cu.y } : toScreen(cB, cu.x, cu.y), cs = cu.scr ? 1 : clamp(cB.s, 1, 1.6) * (cu.down ? .92 : 1);
    cursor.style.display = ''; cursor.style.transform = `translate(${sp.x.toFixed(2)}px, ${sp.y.toFixed(2)}px) scale(${cs.toFixed(3)})`;
  } else cursor.style.display = 'none';
  const sa = cu && cu.scr ? seg(t, 11.3, 11.55) * (1 - seg(t, RELEASE, RELEASE + .35)) : 0;
  put(K, 'stack', sa > 0, v => { stack.style.display = v ? '' : 'none'; });
  if (sa > 0) {
    const sh = 1 - .8 * ease(seg(t, RELEASE, RELEASE + .35));
    stack.style.opacity = sa.toFixed(3);
    stack.style.transform = `translate(${(cu.x + 6).toFixed(2)}px, ${(cu.y + 46).toFixed(2)}px) scale(${sh.toFixed(3)})`;
  }
  put(K, 'badge', t >= 11.4, v => { badge.style.visibility = v ? '' : 'hidden'; });
}

/* ================= v5: the opening (0-7 s), "The Board" (loop-video-script-v5.md) =================
   C1 Obama's banner drops onto a black phone screen; the camera zooms into it. C2 the tap opens the group chat.
   C3-C4 Robbins and Buffett type and answer; tapbacks. C5 you add Ines: her round photo (her stage, live from
   drawStage) and typing dots. C6 the camera pushes into her photo until, at 7.0 s, it is v3 shot 1 full frame.
   The chat is DOM in one world div (#chat, 1440x810 at camera scale 1, sharp at any zoom, seen by check-text);
   Ines's round photo is drawn in screen space on #opush, above the chat, so the push can go far past the chat. */
const OFIELD = '#0B0F0D';
const PH = { x: 510, y: 45, w: 420, h: 750 };                     // the phone screen, world
const BAN = { x: 15, y: 18, w: 390, h: 72 };                       // the banner, phone coords
const BAN_C = { x: PH.x + BAN.x + BAN.w / 2, y: PH.y + BAN.y + BAN.h / 2 };
const THREAD_Y = 112, GAP = 12, NAME_H = 17, SYS_H = 14, AV = 30, BX = 50, RX = 408, DOTS = { w: 51, h: 33 };
const CHAT_UP = [1.98, 2.3];                                         // the chat comes up under the fading banner
const PUSH = [5.6, 7.0], S_CHAT = 1.18, S_END = 90;               // S_END: the 30 px circle is far past the corners by 6.6 s
const INES_U = 729 / 30, INES_F0 = { x: 1010, y: 560 };            // her photo: 729 stage units across the circle, on her
const v3At = T => T < OPENING ? 0 : T < OPENING + 8 ? (T - OPENING) * 1.25 : T - 5;   // shots 1 and 2 at 4 s each
/* A camera move that keeps one world point gliding on a straight screen path while the zoom goes log-linear. */
function glide(c0, c1, P, k) {
  const s = Math.exp(lerp(Math.log(c0.s), Math.log(c1.s), k)), a = toScreen(c0, P.x, P.y), b = toScreen(c1, P.x, P.y);
  return camAt(P.x - (lerp(a.x, b.x, k) - W / 2) / s, P.y - (lerp(a.y, b.y, k) - H / 2) / s, s);
}
const CAM0 = camAt(720, 420, 1), CHAT0 = camAt(720, 393, 1.12), CHAT1 = camAt(720, 378, S_CHAT);   // the phone's top just inside the frame
const camBan = T => camAt(BAN_C.x, BAN_C.y, 3.4 * Math.pow(3.5 / 3.4, seg(T, 1.1, 1.9)));
let OP, INES_P;   // the chat's elements; Ines's photo centre (world) once the thread is still
function camO(T) {
  if (T < .55) return CAM0;
  if (T < 1.1) return glide(CAM0, camBan(1.1), BAN_C, ease(seg(T, .55, 1.1)));
  if (T < 1.9) return camBan(T);
  if (T < CHAT_UP[1]) return glide(camBan(1.9), CHAT0, BAN_C, ease(seg(T, 1.9, CHAT_UP[1])));
  if (T < 4.6) return mix(CHAT0, CHAT1, ease(seg(T, CHAT_UP[1], 4.6)));
  const onI = camAt(INES_P.x, INES_P.y, S_CHAT);
  if (T < PUSH[0]) return mix(CHAT1, onI, ease(seg(T, 4.6, PUSH[0])));
  return camAt(INES_P.x, INES_P.y, Math.exp(lerp(Math.log(S_CHAT), Math.log(S_END), ease(seg(T, ...PUSH)))));
}
/* The opening's drifters: a few calm fireflies in the dark around the phone (screen space). */
const ODRIFT = (() => { const r = rng(hash('loop:open')), out = []; for (let i = 0; i < 9; i++) out.push({ x: r() < .5 ? 40 + r() * 260 : 1140 + r() * 260, y: 60 + r() * 600, a: 10 + r() * 16, p: r() * TAU, d: 7 + r() * 5 }); return out; })();

/* A round photo (as a data URL): toned to the field, eyes level, at 42 % of the height, 0.33 of the width apart. */
function roundPhoto(img, [[lx, ly], [rx, ry]], size = 384) {
  const cv = Object.assign(document.createElement('canvas'), { width: size, height: size }), g = cv.getContext('2d');
  g.fillStyle = '#2A2A2C'; g.fillRect(0, 0, size, size);
  const sc = .33 * size / Math.hypot(rx - lx, ry - ly);
  g.filter = 'saturate(0.8)'; g.translate(size / 2, .42 * size); g.rotate(-Math.atan2(ry - ly, rx - lx)); g.scale(sc, sc);
  g.translate(-(lx + rx) / 2, -(ly + ry) / 2); g.drawImage(img, 0, 0);
  return cv.toDataURL('image/png');
}
/* Ines's photo for the header: the same crop of her stage as her live photo in the thread starts on. */
function inesPhoto(size = 256) {
  const cv = Object.assign(document.createElement('canvas'), { width: size, height: size }), g = cv.getContext('2d');
  g.fillStyle = '#090807'; g.fillRect(0, 0, size, size);
  const k = size / (INES_U * AV); g.translate(size / 2 - INES_F0.x * k, size / 2 - INES_F0.y * k); g.scale(k, k);
  drawStage(g, W, H, -2.7, HERO_LOOK);
  return cv.toDataURL('image/png');
}

/* The chat's DOM: the phone, the banner, the header, the blocks of the thread, the input bar. */
function buildChat(photos, ines) {
  const mk = (tag, cls, parent, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; parent.append(e); return e; };
  const chat = $('#chat'), phone = mk('div', 'phone', chat);
  const field = mk('div', 'field', phone);
  const head = mk('div', 'head', phone), thread = mk('div', 'thread', phone);
  const heads = [...photos, ines].map(u => Object.assign(mk('img', 'hp', head), { src: u }));
  mk('div', 'gname', head, GROUP); const gcount = mk('div', 'gcount', head, members(3)); mk('div', 'hair', head);
  const banner = mk('div', 'banner', phone);
  Object.assign(mk('img', 'bp', banner), { src: photos[0] }); mk('div', 'bn', banner, PEOPLE[0].name); mk('div', 'bm', banner, PEOPLE[0].line);
  const TAIL = { them: 'M8 0H20V20H0C6 19 8 14 8 8Z', you: 'M12 0H0V20H20C14 19 12 14 12 8Z' };
  const block = (kind, o = {}) => {
    const b = { kind, from: o.from ?? 0, at: o.at ?? null, k: {} };
    if (kind === 'sys') { b.el = mk('div', 'sys', thread, SYSTEM); thread.append(b.el); return b; }
    if (kind !== 'you') { b.name = mk('div', 'nm', thread, o.name); if (o.photo) b.av = Object.assign(mk('img', 'av', thread), { src: o.photo }); }
    b.bub = mk('div', 'bub ' + (kind === 'you' ? 'me' : 'them'), thread);
    if (o.text) b.tx = mk('div', 'tx', b.bub, o.text);
    b.dots = mk('div', 'dots', b.bub); b.dot = [0, 1, 2].map(() => mk('i', '', b.dots));
    if (o.text) {
      b.tail = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); b.tail.setAttribute('class', 'tail'); b.tail.setAttribute('viewBox', '0 0 20 20');
      const p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); p.setAttribute('d', TAIL[kind === 'you' ? 'you' : 'them']); p.setAttribute('fill', kind === 'you' ? '#0A84FF' : '#26262A'); b.tail.append(p); thread.append(b.tail);
    }
    if (o.tap) { b.tap = mk('div', 'tap', thread, o.tap[0]); b.tapAt = o.tap[1]; }
    return b;
  };
  const blocks = [
    block('you', { text: ASK }),
    block('them', { name: PEOPLE[0].name, photo: photos[0], text: PEOPLE[0].line }),
    block('them', { name: PEOPLE[1].name, photo: photos[1], text: PEOPLE[1].line, from: 2.3, at: 2.75, tap: [TAPBACKS[0], 3.0] }),
    block('them', { name: PEOPLE[2].name, photo: photos[2], text: PEOPLE[2].line, from: 3.1, at: 3.55, tap: [TAPBACKS[1], 3.9] }),
    block('sys', { from: 4.6 }),
    block('ines', { name: NAME, from: 4.85 }),
  ];
  // each message bubble's size, tight to its longest line (measured once; the text never re-wraps while it morphs)
  for (const b of blocks) {
    if (!b.tx) continue;
    const r = b.tx.ownerDocument.createRange(); r.selectNodeContents(b.tx);
    const line = Math.max(...[...r.getClientRects()].map(q => q.width));
    b.tx.style.width = Math.ceil(line + 1) + 'px';
    const box = b.bub.getBoundingClientRect(); b.w = box.width; b.h = box.height;
  }
  OP = { root: $('#opening'), cv: $('#ocv'), push: $('#opush'), chat, phone, head, thread, heads, gcount, banner, blocks };
  INES_P = layoutAt(6).ines;
}

/* Where every block of the thread is at time T (phone coords), and Ines's photo centre (world). Pure. */
function layoutAt(T) {
  let y = THREAD_Y, ines = null;
  const out = OP.blocks.map(b => {
    if (T < b.from) return null;
    const a = seg(T, b.from, b.from + (b.kind === 'sys' ? .25 : .15));
    let w = b.w, h = b.h, m = 1;
    if (b.kind === 'ines') { w = DOTS.w; h = DOTS.h; m = 0; }
    else if (b.at != null) { m = 1 - Math.pow(1 - seg(T, b.at, b.at + .18), 3); w = lerp(DOTS.w, b.w, m); h = lerp(DOTS.h, b.h, m); }
    const top = y, by = top + (b.kind === 'you' || b.kind === 'sys' ? 0 : NAME_H), rise = 6 * (1 - a);
    y += (b.kind === 'sys' ? SYS_H : by - top + h) + GAP;
    if (b.kind === 'ines') ines = { x: PH.x + 12 + AV / 2, y: PH.y + by + h - AV / 2 + rise };
    return { top: top + rise, by: by + rise, w, h, m, a };
  });
  return { out, ines };
}

const px = v => v.toFixed(2) + 'px';
function renderChat(T) {
  const { out } = layoutAt(T), chatA = seg(T, ...CHAT_UP);
  OP.head.style.opacity = chatA.toFixed(3);
  // the banner: drops in (ease-out, ~8 px overshoot), the tap pulse, then it fades as the chat comes up
  const p = seg(T, .3, .55), c1 = 1.45, back = 1 + (c1 + 1) * Math.pow(p - 1, 3) + c1 * Math.pow(p - 1, 2);
  const by = lerp(-90, BAN.y, back), pulse = 1 - .02 * Math.sin(Math.PI * seg(T, 1.9, 1.98));
  const ba = T < .3 ? 0 : 1 - seg(T, CHAT_UP[0], 2.25);
  put(K, 'ban', ba > 0, v => { OP.banner.style.display = v ? '' : 'none'; });
  OP.banner.style.opacity = ba.toFixed(3);
  OP.banner.style.transform = `translate(${px(BAN.x)}, ${px(by)}) scale(${pulse.toFixed(4)})`;
  // the header: three photos, then Ines's joins and the count turns to 4 at 4.6 s
  const k4 = ease(seg(T, 4.6, 4.85)), gw = lerp(42 + 2 * 28.5, 42 + 3 * 28.5, k4), x0 = PH.w / 2 - gw / 2;
  OP.heads.forEach((im, i) => {
    const s = i < 3 ? 1 : lerp(.4, 1, k4);
    im.style.transform = `translate(${px(x0 + i * 28.5)}, 16px) scale(${s.toFixed(3)})`;
    if (i === 3) im.style.opacity = k4.toFixed(3);
  });
  put(K, 'members', members(T >= 4.6 ? 4 : 3), v => { OP.gcount.textContent = v; });
  // the thread: it comes up as one layer, so a bubble and its tail never show their overlap mid-fade
  OP.thread.style.opacity = chatA.toFixed(3);
  OP.blocks.forEach((b, i) => {
    const L = out[i], on = !!L && chatA > 0;
    put(b.k, 'on', on, v => { for (const e of [b.el, b.name, b.av, b.bub, b.tail, b.tap]) if (e) e.style.display = v ? '' : 'none'; });
    if (!on) return;
    const op = L.a.toFixed(3);
    if (b.kind === 'sys') { b.el.style.opacity = op; b.el.style.transform = `translateY(${px(L.top)})`; return; }
    const left = b.kind === 'you' ? RX - L.w : BX;
    b.bub.style.opacity = (b.kind === 'ines' ? L.a * (1 - seg(T, 5.7, 5.9)) : +op).toFixed(3);
    b.bub.style.transform = `translate(${px(left)}, ${px(L.by)})`;
    b.bub.style.width = px(L.w); b.bub.style.height = px(L.h);
    if (b.name) { b.name.style.opacity = op; b.name.style.transform = `translate(${px(BX + 12)}, ${px(L.top)})`; }
    if (b.av) { b.av.style.opacity = op; b.av.style.transform = `translate(12px, ${px(L.by + L.h - AV)})`; }
    if (b.tx) b.tx.style.opacity = (b.at == null ? 1 : seg(T, b.at + .06, b.at + .18)).toFixed(3);
    const dotsOn = b.kind === 'ines' || (b.at != null && T < b.at);
    put(b.k, 'dots', dotsOn, v => { b.dots.style.display = v ? '' : 'none'; });
    if (dotsOn) b.dot.forEach((d, j) => { d.style.opacity = (.35 + .65 * (.5 - .5 * Math.cos(TAU * (T - j * .15) / .9))).toFixed(3); });
    if (b.tail) {
      b.tail.style.opacity = (L.m * +op).toFixed(3);
      b.tail.style.transform = `translate(${px(b.kind === 'you' ? RX - 12 : BX - 8)}, ${px(L.by + L.h - 20)})`;
    }
    if (b.tap) {
      const q = seg(T, b.tapAt, b.tapAt + .22), s = q < .6 ? lerp(.4, 1.1, ease(q / .6)) : lerp(1.1, 1, (q - .6) / .4);
      b.tap.style.opacity = (T < b.tapAt ? 0 : seg(T, b.tapAt, b.tapAt + .06) * +op).toFixed(3);
      b.tap.style.transform = `translate(${px(left + L.w - 4 - 12.75)}, ${px(L.by - 6 - 12.75)}) scale(${s.toFixed(3)})`;
    }
  });
  return out;
}

/* Ines's round photo in screen space: her stage, live. A true push: the stage inside grows with the camera
   (s / INES_U, so exactly the full frame from s ~24 on and at 7.0 s it is v3 shot 1), and the circle opens past
   the corners. She stays at the circle's centre and only late (cubic) drifts to her own place in that frame. */
function drawInes(g, c, T) {
  const L = layoutAt(T).ines, p = toScreen(c, L.x, L.y), r = AV / 2 * c.s;
  const u = clamp(Math.log(c.s / S_CHAT) / Math.log(INES_U / S_CHAT)), sig = Math.min(1, c.s / INES_U), w = u * u * u;
  const q = { x: p.x + w * (INES_F0.x - W / 2), y: p.y + w * (INES_F0.y - H / 2) };   // where her point lands on screen
  g.save(); g.beginPath(); g.arc(p.x, p.y, r, 0, TAU); g.clip();
  g.fillStyle = '#090807'; g.fillRect(0, 0, W, H);
  g.translate(q.x - INES_F0.x * sig, q.y - INES_F0.y * sig); g.scale(sig, sig);
  drawStage(g, W, H, (T - OPENING) * 1.25, HERO_LOOK);
  g.restore();
}

function renderOpening(T) {
  const on = T < OPENING;
  put(K, 'opening', on, v => { OP.root.style.display = v ? '' : 'none'; });
  if (!on) return;
  const c = camO(T), g = sizeCanvas(OP.cv, W, H, DPR());
  g.fillStyle = OFIELD; g.fillRect(0, 0, W, H);
  // a few fireflies in the dark around the phone; gone while the banner fills the frame and once the push starts
  const fa = .45 * (1 - clamp((c.s - 1.2) / 1.8)) * (1 - seg(T, PUSH[0], 6.2));
  if (fa > 0) {
    g.globalCompositeOperation = 'lighter';
    for (const d of ODRIFT) sprite(g, spriteOf(FLY), d.x + d.a * Math.sin(T * .6 + d.p), d.y + d.a * .6 * Math.cos(T * .5 + d.p), d.d, fa);
    g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
  }
  // the chat rides the camera; it fades to the field as the push leaves it (5.8-6.2 s)
  const ca = 1 - seg(T, 5.8, 6.2);
  put(K, 'chat', ca > 0, v => { OP.chat.style.display = v ? '' : 'none'; });
  if (ca > 0) { OP.chat.style.opacity = ca.toFixed(3); OP.chat.style.transform = camCSS(c); renderChat(T); }
  // Ines's photo, above the chat
  const ia = seg(T, 4.85, 5.0);
  put(K, 'ines', ia > 0, v => { OP.push.style.display = v ? '' : 'none'; });
  if (ia > 0) { OP.push.style.opacity = ia.toFixed(3); drawInes(sizeCanvas(OP.push, W, H, DPR()), c, T); }
  window.__camO = c;
}


function renderAt(tIn) {
  const T = ((tIn % LOOP) + LOOP) % LOOP;
  renderV3(v3At(T), T);
  renderOpening(T);
  // one caption per shot, one baseline, 400 ms fades; then the headline, the tag and the credit line
  const cap = CAPTIONS.find(x => T >= x[1] && T < x[2]);
  if (cap) { put(K, 'cap', cap[0], v => { title.textContent = v; }); title.style.opacity = fade(T, cap[1], cap[2]).toFixed(3); }
  else title.style.opacity = '0';
  end.style.opacity = (T >= END[0] && T < END[1] ? fade(T, END[0], END[1]) : 0).toFixed(3);
  put(K, 'credit', fade(T, CREDIT_AT, END[1]).toFixed(3), v => { credit.style.display = +v ? '' : 'none'; credit.style.opacity = v; });
  // the seam: frame 0 fades up from the dark (0-0.3 s); the end is that dark from 54.8 s (v3's 49.8)
  dark.style.opacity = (T < .3 ? 1 - ease(T / .3) : T >= LOOP - .2 ? 1 : 0).toFixed(4);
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
  const docA = frameA.contentDocument; style(docA, KILL); style(docA, VIDEO_A); A = { doc: docA, sky: docA.querySelector('#sky') };
  B = setupB(frameB.contentDocument); FB = framesB();
  buildFolder();
  // v5's opening: the three round photos from the full-size originals, Ines's from her stage, then the chat's DOM
  const photos = await Promise.all(PEOPLE.map(async p => { const im = new Image(); im.src = '/loop/people/' + p.file; await im.decode(); return roundPhoto(im, p.eyes); }));
  buildChat(photos, inesPhoto());
  credit.innerHTML = ''; for (const line of CREDIT) credit.append(Object.assign(document.createElement('div'), { textContent: line }));
  ptime.textContent = PLAYER_TIME;
  await document.fonts.ready;
  onBaseline(title, CAPTIONS[0][0]);
  const h1 = end.querySelector('h1'); end.style.top = '0px';
  const probe = document.createElement('span'); probe.style.cssText = 'display:inline-block;width:0;height:0;vertical-align:baseline'; h1.append(probe);
  end.style.top = (BASELINE - probe.getBoundingClientRect().top).toFixed(2) + 'px'; probe.remove();
  window.renderAt = renderAt;
  const q = new URLSearchParams(location.search).get('t');
  renderAt(q != null ? +q : 0);
  return true;
})();
