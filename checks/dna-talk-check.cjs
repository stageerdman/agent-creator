// Browser check for F14: the faint talk with a created agent over its DNA on the build screen.
// Usage: node checks/dna-talk-check.cjs http://localhost:3505
// Point it at the mock-engine server (only the CLI faked) on a scratch home:
//   AGENT_CREATOR_HOME=<scratch folder> PORT=3505 node checks/mock-engine-server.mjs
// Needs playwright-core (npm install --no-save playwright-core) and Chrome.
const pw = require('playwright-core');
const fs = require('fs');
const path = require('path');
const base = process.argv[2] || 'http://localhost:3505';
let fails = 0;
const ok = (c, label, extra = '') => { if (!c) fails++; console.log((c ? 'PASS ' : 'FAIL ') + label + (extra ? '  ' + extra : '')); };
const json = async (method, path, body) => (await fetch(base + path, { method, headers: { 'content-type': 'application/json' }, body: body ? JSON.stringify(body) : undefined })).json();

(async () => {
  const { id } = await json('POST', '/api/agents');
  // A real skill file, so talk is given it (talk reads only skill files and Knowledge passages).
  const dir = path.resolve('.tmp-test/dna-talk-src'), src = path.join(dir, 'soup.md');
  fs.mkdirSync(dir, { recursive: true }); fs.writeFileSync(src, '# Soup\n\nSimmer the stock for an hour. Salt at the end.\n');
  await json('POST', `/api/agents/${id}/skills`, { name: 'Soup', files: [{ path: src, size: fs.statSync(src).size, source: src }] });
  const browser = await pw.chromium.launch({ channel: 'chrome', headless: true });
  const page = await browser.newPage({ viewport: { width: 1200, height: 820 } });
  const errors = [];
  page.on('console', m => { if (m.type() === 'error' && !/favicon\.ico$/.test(m.location().url || '')) errors.push(m.text() + ' ' + (m.location().url || '')); });
  page.on('pageerror', e => errors.push(String(e)));
  const info = () => page.evaluate(() => window.dnaTalk && window.dnaTalk.info());

  await page.goto(`${base}/new?agent=${id}`); await page.waitForTimeout(1200);
  ok((await info()) && !(await info()).shown, '1. a draft not yet created: no talk box', JSON.stringify(await info()));

  await json('POST', `/api/agents/${id}/save`);
  await page.goto(`${base}/new?agent=${id}`); await page.waitForTimeout(1200);
  ok((await info()).shown, '2. a created agent, Sketcher shut: the talk box shows');
  const look = await page.evaluate(() => { const f = document.querySelector('#dna-talk'); const r = f.getBoundingClientRect(); return { op: getComputedStyle(document.querySelector('#dna-talk-box')).opacity, w: Math.round(r.width), bottom: Math.round(innerHeight - r.bottom), ph: document.querySelector('#dna-talk-box').placeholder }; });
  ok(Number(look.op) < 0.6 && look.w > 100 && /^Talk to /.test(look.ph), '2. it is faint, sized and named', JSON.stringify(look));

  await page.click('#handle'); await page.waitForTimeout(500);
  ok(!(await info()).shown, '3. the Sketcher opened: the talk box hides');
  await page.keyboard.press('Escape'); await page.waitForTimeout(500);
  ok((await info()).shown, '3. the Sketcher shut again: the talk box is back');

  await page.fill('#dna-talk-box', `Hello <used>{"skills":["Soup"],"files":[${JSON.stringify(src)}]}</used>`);
  await page.press('#dna-talk-box', 'Enter');
  let lit = null;
  for (let t = 0; t < 40 && !lit; t++) {
    await page.waitForTimeout(100);
    lit = await page.evaluate(() => { const s = [...document.querySelectorAll('#menu .star.lit')].map(b => b.textContent.trim()); const took = [...document.querySelectorAll('#menu [data-section].took')].map(e => e.dataset.section); return s.length || took.length ? { stars: s, took } : null; });
  }
  await page.waitForTimeout(800);
  const I = await info();
  ok(/Echo: Hello/.test(I.answer) && !I.busy, '4. the answer shows over the DNA', JSON.stringify(I));
  ok(/^Used/.test(I.used) && /Soup/.test(I.used), '4. a quiet Used line names what it used', I.used);
  ok(lit && lit.stars.includes('Soup') && !lit.took.includes('knowledge'), '4. the Soup star lit, Knowledge did not', JSON.stringify(lit));
  await page.waitForTimeout(1500);
  ok(await page.evaluate(() => !document.querySelector('#menu .lit, #menu .took')), '4. the light fades after a moment');
  const shot = await page.evaluate(() => { const s = document.querySelector('#dna-say'); return !s.hidden && s.getBoundingClientRect().height > 0; });
  ok(shot, '4. the answer is visible');
  await page.screenshot({ path: '.tmp-test/dna-talk.png' }).catch(() => {});

  ok(errors.length === 0, '5. no console errors', errors.join(' | '));
  await browser.close();
  console.log(fails ? `${fails} FAILED` : 'ALL PASS');
  process.exit(fails ? 1 : 0);
})().catch(e => { console.log('FAIL crashed: ' + e.message); process.exit(1); });
