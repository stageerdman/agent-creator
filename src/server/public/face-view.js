/* face-view.js (P11.1 + P11.2): the agent's face, changed in one place. The big face on the Profile tab is the one
 * way in (a button: click, Enter or Space). The panel opens in place of the views and the big face hides, so the
 * stage is the only copy of the face and the drop target (E3, E4). A photo comes in by `Use a photo…`, a drop on
 * the stage or ⌘V; it is cropped in the stage (move + zoom), and `Done` saves a fresh 512 px JPEG and closes (E1).
 * With a photo: `Remove` (Undo puts the same bytes back). Without: the sittings row (first sitting, the face it
 * opened with, three drawn); choosing one keeps it at once (E2: no Undo). Every status line shows in one spot under
 * the stage, wait words only after 300 ms (E6, E7). Every change fires `agent:face` on window (S3).
 * Spec: Reports/character-photo-spec.md (S6–S27) with Reports/character-photo-signoff.md (E1–E8). Tested in face-view.test.mjs. */
import { sittings, drawSitting } from './icon-mock.js';
import { claimPanel, releasePanel } from './one-panel.js';

export const STAGE = 176, FRAME = 240, OUT = 512, WAIT = 300, MAX_ZOOM = 4;

/* The crop, in stage px: the image's top-left (x, y) and scale s. Pure, so it's tested on its own. */
export function coverScale(w, h, size = STAGE) { return size / Math.min(w, h); }
export function clampCrop({ x, y, s }, w, h, size = STAGE) {
  const cx = Math.min(0, Math.max(size - w * s, x)), cy = Math.min(0, Math.max(size - h * s, y));
  return { x: cx, y: cy, s };
}
/* First guess: centred; a tall image puts the circle's top at 1/6 of its height (the upper-third rule). */
export function firstCrop(w, h, size = STAGE) {
  const s = coverScale(w, h, size);
  const x = (size - w * s) / 2, y = h > w ? -(h / 6) * s : (size - h * s) / 2;
  return clampCrop({ x, y, s }, w, h, size);
}
/* Zoom z (1–4× cover) around the stage centre. */
export function zoomCrop(c, z, w, h, size = STAGE) {
  const base = coverScale(w, h, size), s = base * Math.min(MAX_ZOOM, Math.max(1, z));
  const px = (size / 2 - c.x) / c.s, py = (size / 2 - c.y) / c.s;
  return clampCrop({ x: size / 2 - px * s, y: size / 2 - py * s, s }, w, h, size);
}
export function moveCrop(c, dx, dy, w, h, size = STAGE) { return clampCrop({ x: c.x + dx, y: c.y + dy, s: c.s }, w, h, size); }

/* Browser defaults: decode upright (phone photos), encode a fresh JPEG (no EXIF, no GPS). */
const decodeImage = file => createImageBitmap(file, { imageOrientation: 'from-image' });
function encodeCrop(doc, img, c) {
  const cv = doc.createElement('canvas'); cv.width = OUT; cv.height = OUT;
  const k = OUT / STAGE, ctx = cv.getContext('2d');
  ctx.fillStyle = '#0B1410'; ctx.fillRect(0, 0, OUT, OUT);
  ctx.drawImage(img, c.x * k, c.y * k, img.width * c.s * k, img.height * c.s * k);
  return new Promise((ok, no) => cv.toBlob(b => (b ? ok(b) : no(new Error('encode'))), 'image/jpeg', 0.88));
}
const isImage = f => f && /^image\//.test(f.type || '');
const firstImage = list => [...(list || [])].find(isImage) || null;

/* face: the big face (a button); header: the panel goes after it; views: hidden while open.
 * agent(): the agent as it is now; onChange(next): the page redraws its face from next. */
export function mountFace({ doc = document, win = globalThis, face, header, views, agent, files = () => [], createDna,
  reduced = false, fetch: f = globalThis.fetch, onChange = () => {}, decode = decodeImage, encode = null,
  raf = globalThis.requestAnimationFrame, later = setTimeout, stop = clearTimeout } = {}) {
  const nameOf = a => (a && ((a.draft && a.draft.name) || a.name)) || '';
  const label = () => `Change ${nameOf(agent())}’s face`;
  const asButton = on => {
    if (on) { face.setAttribute('role', 'button'); face.setAttribute('tabindex', '0'); face.setAttribute('aria-label', label()); face.setAttribute('title', label()); face.removeAttribute('aria-hidden'); face.classList.add('can-open'); }
    else { for (const k of ['role', 'tabindex', 'aria-label', 'title']) face.removeAttribute(k); face.classList.remove('can-open'); }
  };
  asButton(true);
  const url = () => '/api/agents/' + encodeURIComponent(agent().id) + '/face';

  let panel = null, stage = null, status = null, parts = null, opened = null, round = 0, slots = [], loops = [];
  let crop = null, kept = null, waitT = null, busy = false, onKey = null, onPaste = null, faceWas = false, viewsWere = false;

  /* One status line, under the stage (E6). err: role=alert. undo: the Undo button after it. */
  function say(text, { err = false, undo = null } = {}) {
    if (!status) return;
    status.replaceChildren(); status.hidden = !text; status.classList.toggle('err', err);
    if (err) status.setAttribute('role', 'alert'); else status.removeAttribute('role');
    if (!text) return;
    status.append(text);
    if (undo) { const b = doc.createElement('button'); b.type = 'button'; b.className = 'act undo'; b.textContent = 'Undo';
      b.addEventListener('click', undo); status.append(' · ', b); }
  }
  /* A wait word only after 300 ms with no result (E7). */
  function wait(word) { stop(waitT); waitT = later(() => { waitT = null; say(word); }, WAIT); }
  function waited() { stop(waitT); waitT = null; }

  function changed(next) {
    const a = agent(), look = { ...(a.look || {}), ...(next.look || {}) };
    const merged = { ...a, ...next, look };
    onChange(merged);
    const ev = { id: merged.id, photo: merged.photo || null, seed: look.seed ?? null };
    if (win && win.dispatchEvent && typeof win.CustomEvent === 'function') win.dispatchEvent(new win.CustomEvent('agent:face', { detail: ev }));
    return merged;
  }

  /* The stage: the face as it is now (photo or alive fireflies), or the crop. */
  function showStage() {
    loops = loops.filter(l => l.where !== 'stage');
    const a = agent();
    if (a.photo) {
      const img = doc.createElement('img'); img.alt = ''; img.setAttribute('alt', ''); img.setAttribute('draggable', 'false');
      img.setAttribute('decoding', 'async'); img.src = a.photo; img.className = 'stage-face';
      stage.replaceChildren(img);
    } else {
      const cv = doc.createElement('canvas'); cv.width = STAGE; cv.height = STAGE; cv.className = 'stage-face'; cv.setAttribute('aria-hidden', 'true');
      stage.replaceChildren(cv);
      loops.push({ where: 'stage', logo: createDna(cv, { seed: a.look && a.look.seed, name: nameOf(a), files: files() }) });
    }
    stage.removeAttribute('tabindex'); stage.removeAttribute('aria-label'); stage.removeAttribute('role');
  }

  let last = 0, ticking = false;
  const loop = t => { if (!panel || !raf) { ticking = false; return; } const dt = last ? Math.min(.05, (t - last) / 1000) : 1 / 60; last = t;
    for (const l of loops) if (l.logo) l.logo.draw(t, dt, reduced);
    if (crop && crop.dirty) paintCrop();
    raf(loop); };
  const tick = () => { if (!ticking && raf) { ticking = true; last = 0; raf(loop); } };

  /* Make (P11.2): first sitting, the face it opened with, three drawn. Hidden while a photo is the face (S12). */
  function drawMake() {
    const a = agent(), first = (a.look && a.look.firstSeed) || (a.look && a.look.seed) || nameOf(a);
    const fresh = []; let r = round;
    while (fresh.length < 3) { for (const s of sittings(nameOf(a), r)) if (s !== first && s !== opened && fresh.length < 3) fresh.push(s); r++; }
    const seeds = [first, ...(opened && opened !== first ? [opened] : []), ...fresh];
    loops = loops.filter(l => l.where !== 'make');
    parts.row.replaceChildren();
    slots = seeds.map((seed, i) => {
      const li = doc.createElement('div'); li.className = 'sitting';
      const btn = doc.createElement('button'); btn.type = 'button'; btn.className = 'look';
      const cv = doc.createElement('canvas'); cv.width = 64; cv.height = 64; cv.setAttribute('aria-hidden', 'true'); btn.append(cv);
      btn.setAttribute('aria-label', i === 0 ? 'First sitting' : `Sitting ${i + 1}`);
      btn.addEventListener('click', () => choose(seed));
      li.append(btn);
      if (i === 0) { const m = doc.createElement('span'); m.className = 'micro'; m.textContent = 'first sitting'; li.append(m); }
      parts.row.append(li);
      const drawn = i >= seeds.length - 3;
      const logo = drawn ? drawSitting((c, o) => createDna(c, { seed: o.name, name: nameOf(a), files: o.files }), cv, { seed, files: files(), reduced, index: i - (seeds.length - 3), later })
        : createDna(cv, { seed, name: nameOf(a), files: files() });
      loops.push({ where: 'make', logo });
      return { seed, btn };
    });
    pressed();
  }
  function pressed() { const s = agent().look && agent().look.seed; for (const x of slots) x.btn.setAttribute('aria-pressed', String(x.seed === s)); }

  async function choose(seed) {
    if (busy || (agent().look && agent().look.seed === seed)) return;
    busy = true; say('');
    try {
      const r = await f(url(), { method: 'PUT', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ seed }) });
      if (!r.ok) throw new Error('seed ' + r.status);
      const j = await r.json();
      changed({ look: { seed: j.seed ?? seed } }); pressed(); showStage();
    } catch { say('Couldn’t change the face. Try again.', { err: true }); }
    busy = false;
  }

  /* Shapes: rest (no photo → Make; photo → Remove) or crop (stage + zoom + preview + Done / Cancel only, S20). */
  function shape() {
    const has = !!agent().photo, cropping = !!crop;
    parts.sources.hidden = cropping; parts.make.hidden = cropping || has; parts.remove.hidden = cropping || !has;
    parts.close.hidden = cropping; parts.cropBar.hidden = !cropping; parts.finish.hidden = !cropping;
  }

  /* ── Getting a photo in ── */
  async function take(file) {
    if (!file || busy) return;
    if (!isImage(file)) { say('Couldn’t read this image. Try a JPEG or PNG.', { err: true }); return; }
    busy = true; say(''); wait('Reading…');
    let img = null;
    try { img = await decode(file); } catch { img = null; }
    waited(); busy = false;
    if (!panel) return;
    if (!img || !img.width) { say('Couldn’t read this image. Try a JPEG or PNG.', { err: true }); return; }
    say(''); startCrop(img);
  }

  function startCrop(img) {
    const w = img.width, h = img.height, first = firstCrop(w, h);
    crop = { img, w, h, first, ...first, z: 1, dirty: true };
    const cv = doc.createElement('canvas'); cv.className = 'crop'; cv.width = FRAME * 2; cv.height = FRAME * 2; cv.setAttribute('aria-hidden', 'true');
    crop.cv = cv; stage.replaceChildren(cv);
    loops = loops.filter(l => l.where !== 'stage');
    stage.setAttribute('tabindex', '0'); stage.setAttribute('role', 'group');
    stage.setAttribute('aria-label', 'Photo crop. Arrows move, plus and minus zoom');
    parts.zoom.value = '1';
    shape(); stage.focus(); tick(); paintCrop();
  }
  function setCrop(c, z = crop.z) { Object.assign(crop, c, { z, dirty: true }); parts.zoom.value = String(z); if (!raf) paintCrop(); }
  function paintCrop() {
    if (!crop) return; crop.dirty = false;
    const { cv, img } = crop, ctx = cv.getContext && cv.getContext('2d');
    const k = 2, off = (FRAME - STAGE) / 2;
    if (ctx) {
      ctx.clearRect(0, 0, cv.width, cv.height);
      const dx = (off + crop.x) * k, dy = (off + crop.y) * k, dw = crop.w * crop.s * k, dh = crop.h * crop.s * k;
      ctx.globalAlpha = .3; ctx.drawImage(img, dx, dy, dw, dh); ctx.globalAlpha = 1;
      ctx.save(); ctx.beginPath(); ctx.arc(FRAME, FRAME, STAGE, 0, Math.PI * 2); ctx.clip(); ctx.drawImage(img, dx, dy, dw, dh); ctx.restore();
    }
    const p = parts.preview, pctx = p.getContext && p.getContext('2d');
    if (pctx) { const q = 56 / STAGE; pctx.clearRect(0, 0, 56, 56); pctx.save(); pctx.beginPath(); pctx.arc(28, 28, 28, 0, Math.PI * 2); pctx.clip();
      pctx.drawImage(img, crop.x * q, crop.y * q, crop.w * crop.s * q, crop.h * crop.s * q); pctx.restore(); }
  }
  function endCrop() { crop = null; showStage(); shape(); say(''); }

  async function done() {
    if (!crop || busy) return;
    busy = true; parts.done.disabled = true; wait('Saving…');
    try {
      const blob = await (encode ? encode(crop) : encodeCrop(doc, crop.img, crop));
      const r = await f(url(), { method: 'PUT', headers: { 'content-type': 'image/jpeg' }, body: blob });
      if (!r.ok) throw new Error('face ' + r.status);
      const j = await r.json();
      waited(); busy = false; crop = null;
      changed({ photo: j.photo });
      close();   // E1: Done saves and closes; focus goes back to the big face
    } catch { waited(); busy = false; if (parts) { parts.done.disabled = false; say('Couldn’t save it. Try again.', { err: true }); } }
  }

  async function remove() {
    if (busy) return;
    busy = true; say('');
    try {
      const was = agent().photo;
      let blob = null;
      try { const b = await f(was); if (b.ok) blob = await b.blob(); } catch { blob = null; }
      const r = await f(url(), { method: 'DELETE' });
      if (!r.ok) throw new Error('remove ' + r.status);
      kept = blob;
      changed({ photo: null }); showStage(); shape(); drawMake();
      say('Photo removed', { undo: kept ? undo : null });
      if (kept) { const b = status.querySelector('.undo'); if (b) b.focus(); } else parts.use.focus();
    } catch { say('Couldn’t change the face. Try again.', { err: true }); }
    busy = false;
  }
  async function undo() {
    if (!kept || busy) return;
    busy = true;
    try {
      const r = await f(url(), { method: 'PUT', headers: { 'content-type': 'image/jpeg' }, body: kept });
      if (!r.ok) throw new Error('undo ' + r.status);
      const j = await r.json(); kept = null;
      changed({ photo: j.photo }); say(''); showStage(); shape(); parts.remove.focus();
    } catch { say('Couldn’t change the face. Try again.', { err: true }); }
    busy = false;
  }

  /* ── The panel ── */
  function el(tag, cls, text) { const e = doc.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function btn(cls, text, fn) { const b = el('button', cls, text); b.type = 'button'; b.addEventListener('click', fn); return b; }

  function open() {
    if (panel) return;
    claimPanel(doc, close);
    const a = agent(), n = nameOf(a);
    opened = (a.look && a.look.seed) || null; round = 0; kept = null; crop = null;
    panel = el('section', 'panel'); panel.id = 'face-panel';
    panel.setAttribute('role', 'region'); panel.setAttribute('aria-label', `${n}’s face`);
    const h = el('h2', null, `${n}’s face`);
    stage = el('div', 'stage');
    status = el('p', 'status'); status.setAttribute('aria-live', 'polite'); status.hidden = true;

    const zoom = el('input'); zoom.type = 'range'; zoom.setAttribute('type', 'range'); zoom.setAttribute('aria-label', 'Zoom');
    zoom.setAttribute('min', '1'); zoom.setAttribute('max', String(MAX_ZOOM)); zoom.setAttribute('step', '0.01'); zoom.value = '1';
    zoom.addEventListener('input', () => { if (crop) setCrop(zoomCrop(crop, +zoom.value, crop.w, crop.h), +zoom.value); });
    const preview = el('canvas', 'preview-face'); preview.width = 56; preview.height = 56; preview.setAttribute('aria-hidden', 'true');
    const cropBar = el('div', 'crop-bar'); cropBar.append(zoom, preview, el('span', 'preview-name', n));

    const input = el('input'); input.type = 'file'; input.setAttribute('type', 'file'); input.setAttribute('accept', 'image/*'); input.hidden = true;
    input.addEventListener('change', () => { const file = firstImage(input.files) || (input.files && input.files[0]); input.value = ''; take(file); });
    const use = btn('act main', 'Use a photo…', () => input.click());
    const sources = el('div', 'sources'); sources.append(use, input, el('p', 'micro', 'stays on this Mac'));

    const row = el('div', 'looks'); row.setAttribute('role', 'group'); row.setAttribute('aria-label', 'Sittings');
    const more = btn('act', 'Draw three more', () => { round++; drawMake(); });
    const make = el('div', 'make'); make.append(row, more);
    const rm = btn('act', 'Remove', remove);
    const close_ = btn('act', 'Close', close);
    const done_ = btn('act main', 'Done', done), cancel = btn('act', 'Cancel', endCrop);
    const finish = el('div', 'actions'); finish.append(done_, cancel);
    const closeRow = el('div', 'actions end'); closeRow.append(close_);
    parts = { sources, use, make, row, remove: rm, close: closeRow, cropBar, finish, zoom, preview, done: done_ };

    panel.append(h, stage, status, cropBar, sources, make, rm, finish, closeRow);
    showStage(); drawMake(); shape();

    // The stage is the one drop target (S14, S15): an image drag says "ready"; anything else is refused.
    stage.addEventListener('dragover', e => { e.preventDefault(); e.stopPropagation && e.stopPropagation();
      const items = [...((e.dataTransfer && e.dataTransfer.items) || [])], ok = !items.length || items.some(i => /^image\//.test(i.type || ''));
      if (e.dataTransfer) e.dataTransfer.dropEffect = ok ? 'copy' : 'none'; stage.classList.toggle('ready', ok); });
    stage.addEventListener('dragleave', () => stage.classList.remove('ready'));
    stage.addEventListener('drop', e => { e.preventDefault(); e.stopPropagation && e.stopPropagation(); stage.classList.remove('ready');
      const file = firstImage(e.dataTransfer && e.dataTransfer.files); if (file) take(file); });
    // Move: drag on the crop. Keys: arrows 4 px (Shift 16), +/- 10 %, 0 = first guess.
    let drag = null;
    stage.addEventListener('pointerdown', e => { if (!crop) return; drag = { x: e.clientX, y: e.clientY }; if (stage.setPointerCapture && e.pointerId != null) stage.setPointerCapture(e.pointerId); });
    stage.addEventListener('pointermove', e => { if (!crop || !drag) return; const dx = e.clientX - drag.x, dy = e.clientY - drag.y; drag = { x: e.clientX, y: e.clientY }; setCrop(moveCrop(crop, dx, dy, crop.w, crop.h)); });
    const up = () => { drag = null; }; stage.addEventListener('pointerup', up); stage.addEventListener('pointercancel', up);
    stage.addEventListener('wheel', e => { if (!crop) return; e.preventDefault(); const z = Math.min(MAX_ZOOM, Math.max(1, crop.z * Math.exp(-e.deltaY / 300))); setCrop(zoomCrop(crop, z, crop.w, crop.h), z); });
    stage.addEventListener('keydown', e => {
      if (!crop) return;
      const step = e.shiftKey ? 16 : 4, mv = { ArrowLeft: [step, 0], ArrowRight: [-step, 0], ArrowUp: [0, step], ArrowDown: [0, -step] }[e.key];
      let next = null, z = crop.z;
      if (mv) next = moveCrop(crop, mv[0], mv[1], crop.w, crop.h);
      else if (e.key === '+' || e.key === '=') { z = Math.min(MAX_ZOOM, crop.z * 1.1); next = zoomCrop(crop, z, crop.w, crop.h); }
      else if (e.key === '-') { z = Math.max(1, crop.z / 1.1); next = zoomCrop(crop, z, crop.w, crop.h); }
      else if (e.key === '0') { z = 1; next = crop.first; }
      if (!next) return;
      e.preventDefault && e.preventDefault(); setCrop(next, z);
    });

    viewsWere = views ? views.hidden : false; if (views) views.hidden = true;
    faceWas = face.hidden; face.hidden = true; asButton(false);   // E3, E4: one copy of the face, not a button while open
    header.after(panel);
    onKey = e => { if (e.key !== 'Escape') return; e.preventDefault && e.preventDefault(); if (crop) { endCrop(); stage.focus(); } else close(); };
    doc.addEventListener('keydown', onKey);
    onPaste = e => { const file = firstImage(e.clipboardData && e.clipboardData.files); if (file) { e.preventDefault && e.preventDefault(); take(file); } };
    doc.addEventListener('paste', onPaste);
    use.focus(); tick();
  }

  function close() {
    if (!panel) return;
    waited(); panel.remove(); panel = null; stage = null; status = null; parts = null; slots = []; loops = []; crop = null; kept = null;
    releasePanel(doc, close);
    doc.removeEventListener('keydown', onKey); doc.removeEventListener('paste', onPaste); onKey = onPaste = null;
    if (views) views.hidden = viewsWere;
    face.hidden = faceWas; asButton(true);
    face.focus();
  }

  face.addEventListener('click', () => { if (!panel) open(); });
  face.addEventListener('keydown', e => { if (!panel && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault && e.preventDefault(); open(); } });
  return { open, close, isOpen: () => !!panel, take };
}

/* S9: stray file drops anywhere else on the page do nothing (no new tab). The stage stops its own events first. */
export function swallowDrops(target) {
  const no = e => { if (!e.dataTransfer || ![...(e.dataTransfer.types || [])].includes('Files')) return; e.preventDefault(); e.dataTransfer.dropEffect = 'none'; };
  target.addEventListener('dragover', no); target.addEventListener('drop', no);
}
