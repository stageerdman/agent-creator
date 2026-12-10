// Browser check: tapping Knowledge's fireflies, each file name shows only once its own firefly has landed.
// Usage: AGENT_CREATOR_HOME=<scratch> PORT=3505 npm start, then
//        node "updates/2026-12-10 FIREFLY-LIST-LANDING - OPEN/landing-check.cjs" http://localhost:3505
// Needs playwright-core (npm install --no-save playwright-core) and Chrome.
const pw = require('playwright-core');
const base = process.argv[2] || 'http://localhost:3505';
const api = async (method, url, body) => (await fetch(base + url, { method, headers: body ? { 'content-type': 'application/json' } : {}, body: body ? JSON.stringify(body) : undefined })).json();

(async () => {
  const { id } = await api('POST', '/api/agents');
  const files = Array.from({ length: 6 }, (_, i) => ({ path: `notes/file-${i}.md`, size: 100 }));
  await api('POST', `/api/agents/${id}/files`, { files });
  await api('POST', `/api/agents/${id}/sections/knowledge/files`, { files });
  const browser = await pw.chromium.launch({ channel: 'chrome' });
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  const errors = []; page.on('pageerror', e => errors.push(e.message)); page.on('console', m => m.type() === 'error' && errors.push(m.text()));
  await page.goto(`${base}/new?agent=${id}`);
  await page.waitForFunction(() => document.querySelectorAll('[data-section="knowledge"] .names .row').length === 6);
  await page.waitForTimeout(800);
  const K = '[data-section="knowledge"]';
  const watch = page.evaluate(K => new Promise(done => {
    const rows = [...document.querySelectorAll(K + ' .names .row')], flies = [...document.querySelectorAll(K + ' .flies i.d')];
    const shown = rows.map(() => null), landed = flies.map(() => null);
    document.querySelector(K + ' .belt').addEventListener('click', () => {
      const t0 = performance.now();
      requestAnimationFrame(function frame() {
        const t = performance.now() - t0;
        rows.forEach((r, i) => { if (shown[i] == null && +getComputedStyle(r).opacity > .02) shown[i] = Math.round(t); });
        flies.forEach((d, i) => { if (landed[i] == null && !d.getAnimations().some(a => a.id === 'flight' && a.playState !== 'finished')) landed[i] = Math.round(t); });
        if (t < 2500) requestAnimationFrame(frame); else done({ shown, landed });
      });
    }, { once: true });
  }), K);
  await page.waitForTimeout(50);
  await page.click(K + ' .belt');
  const { shown, landed } = await watch;
  let fails = 0;
  shown.forEach((s, i) => {
    const ok = s != null && landed[i] != null && s >= landed[i] - 20;
    if (!ok) fails++;
    console.log(`${ok ? 'PASS' : 'FAIL'} row ${i}: firefly landed ${landed[i]} ms, name began to show ${s} ms`);
  });
  const apart = shown.slice(1).every((s, i) => s - shown[i] >= 40);
  if (!apart) fails++;
  console.log(`${apart ? 'PASS' : 'FAIL'} names appear one by one, not all at once`);
  if (errors.length) { fails++; console.log('FAIL console errors: ' + errors.join(' | ')); } else console.log('PASS no console errors');
  await page.screenshot({ path: require('path').join(__dirname, 'open-list.png') });
  await browser.close();
  process.exit(fails ? 1 : 0);
})();
