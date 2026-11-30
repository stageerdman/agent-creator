// Browser check for the arc after Create (updates/2026-11-30 CREATING-A-SOUL, 02-merlin-magic.md).
// Usage: node checks/creating-a-soul-check.cjs http://localhost:3505 [chrome|webkit|both]
// In a fresh checkout, first: npm install --no-save playwright-core
// If a run loses its browser midway, rerun it. That's the browser, not the arc.
// Start the real server with only the CLI faked, on a scratch home:
//   AGENT_CREATOR_HOME=<scratch folder> PORT=3505 node checks/mock-engine-server.mjs
// Sketcher's fake answer is the words typed, so '{"name":"Clara","ready":true}' names it and asks to Create.
const pw = require('playwright-core');
const base = process.argv[2] || 'http://localhost:3505';
const which = process.argv[3] || 'both';
let fails = 0;
const ok = (cond, label, extra = '') => { if (!cond) fails++; console.log((cond ? 'PASS ' : 'FAIL ') + label + (extra ? '  ' + extra : '')); };
const api = async (method, url, body) => {
  const r = await fetch(base + url, { method, headers: { 'content-type': 'application/json' }, body: body ? JSON.stringify(body) : undefined });
  if (!r.ok) throw new Error(`${method} ${url}: ${r.status}`);
  return r.json();
};
const fresh = async () => { const id = (await api('POST', '/api/agents')).id; await api('PUT', `/api/agents/${id}/draft`, { instructions: 'You help.' }); return id; };

async function run(kind, launch, reduced) {
  const tag = `${kind}${reduced ? ' (reduced)' : ''}`;
  const browser = await launch();
  const ctx = await browser.newContext({ reducedMotion: reduced ? 'reduce' : 'no-preference' });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  const id = await fresh();

  // M1: the name lights once, through a Sketcher turn.
  await page.goto(`${base}/new?agent=${encodeURIComponent(id)}`);
  await page.waitForSelector('#handle.in', { timeout: 8000 });
  await page.evaluate(() => {   // watch #name for .lit (it comes and goes)
    window.__lit = 0; const n = document.getElementById('name');
    new MutationObserver(() => { if (n.classList.contains('lit')) window.__lit++; }).observe(n, { attributes: true, attributeFilter: ['class'] });
    window.__notices = 0; window.__go = null;
  });
  await page.click('#handle');
  await page.fill('#sketcher-box', '{"name":"Clara","ready":true}');
  await page.press('#sketcher-box', 'Enter');
  await page.waitForSelector('#sketcher-log .card button', { timeout: 10000 });
  const nm = await page.$eval('#name', e => e.textContent);
  const lit = await page.evaluate(() => window.__lit);
  ok(nm === 'Clara', `M1 ${tag}: the name arrives`, nm);
  ok(reduced ? lit === 0 : lit === 1, `M1 ${tag}: it lights ${reduced ? 'never (Reduce Motion)' : 'once'}`, String(lit));

  // M2: Create → the line → the panel steps aside → the face flashes once → its own page.
  await page.fill('#sketcher-box', 'make her warmer');   // W4: unsent words
  const t0 = Date.now();
  await page.click('#sketcher-log .card button');
  await page.waitForFunction(() => [...document.querySelectorAll('#sketcher-log .sketcher')].some(d => d.textContent === 'Created. You can keep changing it.'), null, { timeout: 4000 });
  ok(true, `M2 ${tag}: "Created. You can keep changing it." shows`);
  await page.waitForFunction(() => !window.leftSide.info().panel.open, null, { timeout: 2000 });
  const closedAt = Date.now() - t0;
  ok(closedAt >= 300 && closedAt < 900, `M2 ${tag}: the panel steps aside at ~400 ms`, closedAt + ' ms');
  await page.waitForURL(`**/agents/${encodeURIComponent(id)}`, { timeout: 4000 });
  const at = Date.now() - t0;
  ok(reduced ? at >= 1100 && at < 2000 : at >= 1600 && at < 2500, `M2 ${tag}: the hand-over at ${reduced ? 1200 : 1700} ms`, at + ' ms');

  // M3/M4: the same face, Talk focused, Say hello.
  await page.waitForSelector('#views:not([hidden])', { timeout: 8000 });
  const t = await page.evaluate(() => ({ focus: document.activeElement && document.activeElement.id, ph: document.getElementById('talk-box').placeholder, title: document.title, breath: document.getElementById('talk-form').classList.contains('breath') }));
  ok(t.focus === 'talk-box', `M4 ${tag}: the Talk box is focused`, String(t.focus));
  ok(t.ph === 'Say hello to Clara…', `M4 ${tag}: Say hello to Clara…`, t.ph);
  ok(reduced ? !t.breath : t.breath, `M4 ${tag}: the box ${reduced ? 'does not breathe' : 'breathes'}`);
  ok(t.title === 'Clara · Agent Creator', `M3 ${tag}: the page is Clara's`, t.title);
  ok(await page.$$eval('#talk-log > *', d => d.length) === 0, `M4 ${tag}: nothing fake in the log`);

  // M5: the first answer gets the mark, once; a reload keeps it, still.
  await page.fill('#talk-box', 'hi');
  await page.press('#talk-box', 'Enter');
  await page.waitForSelector('#talk-log .agent .used, #talk-log .agent .where', { timeout: 8000 }).catch(() => {});
  await page.waitForFunction(() => !document.querySelector('#talk-log .wait'), null, { timeout: 8000 });
  const m = await page.evaluate(() => { const ms = [...document.querySelectorAll('#talk-log .first-words')]; return { n: ms.length, text: ms[0] && ms[0].textContent, inReply: ms[0] && ms[0].parentElement.classList.contains('agent') && ms[0].parentElement.firstElementChild === ms[0], ph: document.getElementById('talk-box').placeholder }; });
  ok(m.n === 1 && /^First words · \d{1,2} [A-Z][a-z]{2}$/.test(m.text), `M5 ${tag}: one First words mark`, JSON.stringify(m));
  ok(m.inReply, `M5 ${tag}: the mark is the reply's first child`);
  ok(m.ph === 'Talk to Clara', `M4 ${tag}: after the answer, Talk to Clara`, m.ph);
  await page.fill('#talk-box', 'again');
  await page.press('#talk-box', 'Enter');
  await page.waitForFunction(() => document.querySelectorAll('#talk-log .agent').length === 2 && !document.querySelector('#talk-log .wait'), null, { timeout: 8000 });
  ok(await page.$$eval('#talk-log .first-words', d => d.length) === 1, `M5 ${tag}: the second answer gets none`);
  await page.reload();
  await page.waitForSelector('#talk-log .agent', { timeout: 8000 });
  const r = await page.evaluate(() => { const ms = [...document.querySelectorAll('#talk-log .first-words')]; const first = document.querySelector('#talk-log .agent'); return { n: ms.length, lit: ms.some(x => x.classList.contains('lit')), onFirst: !!first && first.firstElementChild === ms[0], breath: document.getElementById('talk-form').classList.contains('breath') }; });
  ok(r.n === 1 && r.onFirst && !r.lit, `M5 ${tag}: after a reload, one mark above the first answer, still`, JSON.stringify(r));
  ok(!r.breath, `M4 ${tag}: no breath once it has answered`);

  // W1/W2/W4: Edit opens the chat as it was; nothing replays; the unsent words are back.
  await page.click('#edit');
  await page.waitForSelector('#handle.in', { timeout: 8000 });
  await page.waitForTimeout(2200);
  const e = await page.evaluate(() => ({ url: location.pathname + location.search, cards: document.querySelectorAll('#sketcher-log .card button').length, created: [...document.querySelectorAll('#sketcher-log > div')].length, box: document.getElementById('sketcher-box').value, lit: document.getElementById('name').classList.contains('lit') }));
  ok(e.url.startsWith('/new?agent='), `W1 ${tag}: Edit stays on /new, no hand-over on load`, e.url);
  ok(e.cards === 0 && e.created > 0, `W1 ${tag}: the chat is there and no Create card comes back`, JSON.stringify(e));
  ok(e.box === 'make her warmer', `W4 ${tag}: the unsent words are back in the box`, JSON.stringify(e.box));
  ok(!e.lit, `M1 ${tag}: the name does not light on Edit`);

  // W2: refresh right after Create stays calm.
  const id2 = await fresh();
  await page.goto(`${base}/new?agent=${encodeURIComponent(id2)}`);
  await page.waitForSelector('#handle.in', { timeout: 8000 });
  await page.click('#handle');
  await page.fill('#sketcher-box', '{"name":"Theo","ready":true}');
  await page.press('#sketcher-box', 'Enter');
  await page.waitForSelector('#sketcher-log .card button', { timeout: 10000 });
  await page.click('#sketcher-log .card button');
  await page.waitForFunction(() => window.leftSide.info().kept, null, { timeout: 4000 });
  await page.reload();
  await page.waitForSelector('#handle.in', { timeout: 8000 });
  await page.waitForTimeout(2200);
  ok(new URL(page.url()).pathname === '/new', `W2 ${tag}: a refresh mid-moment stays on /new, calm`, page.url());

  // E1: a name typed by hand never lights, even when the next turn brings the same name.
  const id3 = await fresh();
  await page.goto(`${base}/new?agent=${encodeURIComponent(id3)}`);
  await page.waitForSelector('#handle.in', { timeout: 8000 });
  await page.waitForSelector('#menu:not([inert])', { timeout: 8000 });
  await page.evaluate(() => {
    window.__lit = 0; const n = document.getElementById('name');
    new MutationObserver(() => { if (n.classList.contains('lit')) window.__lit++; }).observe(n, { attributes: true, attributeFilter: ['class'] });
  });
  await page.click('#name');
  await page.keyboard.press(process.platform === 'darwin' ? 'Meta+A' : 'Control+A');
  await page.keyboard.type('Clara');
  const saved = page.waitForResponse(r => r.url().endsWith('/draft') && r.request().method() === 'PUT', { timeout: 4000 });
  await page.keyboard.press('Enter');
  await saved;
  await page.waitForTimeout(100);
  await page.click('#handle');
  await page.fill('#sketcher-box', '{"name":"Clara","ready":true}');
  await page.press('#sketcher-box', 'Enter');
  await page.waitForSelector('#sketcher-log .card button', { timeout: 10000 });
  await page.waitForTimeout(600);
  const e1 = await page.evaluate(() => ({ name: document.getElementById('name').textContent, lit: window.__lit }));
  ok(e1.name === 'Clara' && e1.lit === 0, `E1 ${tag}: a hand rename to Clara never lights`, JSON.stringify(e1));

  ok(errors.length === 0, `${tag}: no page errors`, errors.slice(0, 3).join(' | '));
  await browser.close();
}

(async () => {
  const kinds = which === 'both' ? ['chrome', 'webkit'] : [which];
  for (const k of kinds) for (const reduced of [false, true]) {
    console.log(`== ${k}${reduced ? ' reduced motion' : ''} against ${base}`);
    await run(k, k === 'chrome' ? () => pw.chromium.launch({ channel: 'chrome' }) : () => pw.webkit.launch(), reduced);
  }
  console.log(fails ? `${fails} FAILED` : 'ALL PASS');
  process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
