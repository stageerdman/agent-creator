// Eye probe for the three chat glitches: no dark box behind the messages, no shine behind Create,
// and the send dot lands in the new 'you' message (not the field) and is gone after.
// Usage: AGENT_CREATOR_HOME=<scratch> PORT=3506 node checks/mock-engine-server.mjs, then
//        node checks/chat-glitch-probe.cjs http://localhost:3506 <out dir>
const pw = require('playwright-core');
const path = require('path');
const fs = require('fs');
const base = process.argv[2] || 'http://localhost:3506';
const out = path.resolve(process.argv[3] || '.tmp-test/chat-glitch');
fs.mkdirSync(out, { recursive: true });
let fails = 0;
const ok = (c, l, x = '') => { if (!c) fails++; console.log((c ? 'PASS ' : 'FAIL ') + l + (x ? '  ' + x : '')); };
const wait = ms => new Promise(r => setTimeout(r, ms));

async function run(kind, reduced) {
  const tag = `${kind}${reduced ? ' reduced' : ''}`;
  const browser = await pw[kind].launch(kind === 'chromium' ? { channel: 'chrome' } : {});
  const page = await browser.newPage({ viewport: { width: 1200, height: 820 }, reducedMotion: reduced ? 'reduce' : 'no-preference' });
  browser.on('disconnected', () => console.log(`(${tag}: the browser process went away)`));
  page.on('crash', () => console.log(`(${tag}: the page crashed)`));
  page.on('pageerror', e => { fails++; console.log(`FAIL ${tag}: page error  ${e.message}`); });
  const { id } = await fetch(base + '/api/agents', { method: 'POST' }).then(r => r.json());
  await page.goto(`${base}/new?agent=${id}`);
  await page.waitForSelector('#handle.in');
  await page.click('#handle'); await wait(500);

  // 1. no fill on the log or any wrapper between the panel and the messages
  const fills = await page.evaluate(() => {
    const p = document.querySelector('#sketcher'), seen = [];
    for (let el = document.querySelector('#sketcher-log'); el && el !== p; el = el.parentElement) {
      const s = getComputedStyle(el); if (s.backgroundColor !== 'rgba(0, 0, 0, 0)' || s.backgroundImage !== 'none') seen.push(el.id || el.tagName);
    }
    return seen;
  });
  ok(fills.length === 0, `1. ${tag}: no dark fill behind the messages`, JSON.stringify(fills));

  // 3. send: record the dot every frame, then compare where it ended with the new bubble's centre
  await page.fill('#sketcher-box', '{"name":"Probe"}');
  await page.evaluate(() => {
    // Each frame: the dot's centre and the new bubble's centre at that same frame (the bubble may move mid-flight).
    window.__path = []; window.__popped = false; window.__grew = false;
    const tick = () => { const d = document.querySelector('.send-fly');
      const you = [...document.querySelectorAll('#sketcher-log > .you')].pop();
      if (you && you.classList.contains('bloom')) window.__grew = true;
      if (d) { if (d.classList.contains('pop')) window.__popped = true;
        // the dot's own centre: its transform, untouched by the pop's scale
        const m = new DOMMatrixReadOnly(getComputedStyle(d).transform), r = you && you.getBoundingClientRect();
        window.__path.push({ x: m.e, y: m.f, pop: d.classList.contains('pop'), bubble: r ? { x: r.left + r.width / 2, y: r.top + r.height / 2 } : null }); }
      if (performance.now() < window.__t0 + 1500) requestAnimationFrame(tick); };
    window.__t0 = performance.now(); requestAnimationFrame(tick);
  });
  await page.keyboard.press('Enter');
  await wait(120); await page.screenshot({ path: path.join(out, `${tag.replace(' ', '-')}-in-flight.png`) });
  await wait(1600);
  const f = await page.evaluate(() => ({ path: window.__path, popped: window.__popped, grew: window.__grew, left: document.querySelectorAll('.send-fly').length,
    sky: (() => { const s = document.querySelector('#sky') || document.querySelector('#mark'); if (!s) return null; const r = s.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; })() }));
  ok(f.left === 0, `3. ${tag}: the dot is gone after it lands`, `left=${f.left}`);
  if (reduced) ok(f.path.length === 0, `3. ${tag}: under Reduce Motion nothing flies`, `frames=${f.path.length}`);
  else {
    // the last frame the dot was seen: where it is vs where the bubble is in that same frame
    const lastF = f.path[f.path.length - 1], end = lastF && { x: lastF.x, y: lastF.y }, bubble = lastF && lastF.bubble;
    const d = end && bubble ? Math.hypot(end.x - bubble.x, end.y - bubble.y) : 999;
    ok(f.path.length > 0 && d < 24, `3. ${tag}: the dot ends in the new message's centre`, JSON.stringify({ frames: f.path.length, end, bubble, d: Math.round(d) }));
    ok(end && end.x < 460, `3. ${tag}: it never heads for the field`, JSON.stringify({ end, field: f.sky }));
    ok(f.popped && f.grew, `3. ${tag}: it pops on landing and the bubble grows out of it`, JSON.stringify({ popped: f.popped, grew: f.grew }));
    const flying = f.path.filter(p => !p.pop), steps = flying.slice(1).map((p, i) => Math.hypot(p.x - flying[i].x, p.y - flying[i].y));
    ok(steps.length === 0 || Math.max(...steps) < 120, `3. ${tag}: one smooth motion, no jumps`, `max step ${Math.round(Math.max(0, ...steps))}px over ${flying.length} frames`);
  }

  // 2. Create (the card's button in the log): no glow on the form or the button
  const CREATE = '#sketcher-log .card button';
  await page.fill('#sketcher-box', '{"name":"Probe","ready":true}'); await page.keyboard.press('Enter');
  await page.waitForSelector(CREATE, { timeout: 8000 }).catch(() => {});
  await wait(600);
  const glow = await page.evaluate(C => {
    const cs = s => { const e = document.querySelector(s); return e ? getComputedStyle(e).boxShadow : 'missing'; };
    const pseudo = s => { const e = document.querySelector(s); return e ? ['::before', '::after'].map(p => getComputedStyle(e, p).content).filter(c => c !== 'none' && c !== 'normal') : []; };
    return { form: cs('#sketcher-form'), create: cs(C), createShown: !!document.querySelector(C),
      pseudos: [...pseudo('#sketcher-form'), ...pseudo(C)] };
  }, CREATE);
  ok(glow.form === 'none', `2. ${tag}: the form has no glow of its own`, glow.form);
  ok(glow.createShown, `2. ${tag}: the Create card shows on ready`);
  ok(glow.create !== 'missing' && !/rgba\(2(16|55), 2(42|55)/.test(glow.create), `2. ${tag}: Create casts no light`, glow.create);
  ok(glow.pseudos.length === 0, `2. ${tag}: no glow pseudo-elements on form or Create`, JSON.stringify(glow.pseudos));
  const P = await page.evaluate(() => { const r = document.querySelector('#sketcher').getBoundingClientRect(); return { x: r.left, y: r.top, width: r.width, height: r.height }; });
  await page.screenshot({ path: path.join(out, `${tag.replace(' ', '-')}-panel-with-create.png`), clip: P });
  await browser.close();
}

(async () => {
  await run('chromium', false);
  await run('chromium', true);
  await run('webkit', false);
  console.log(fails ? `${fails} FAILED` : 'ALL PASS', '| shots in', out);
  process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e.stack); process.exit(1); });
