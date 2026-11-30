// Browser check for the agent page (design/agent-page.md): Edit, Profile, DNA, Talk, the draft line.
// Usage: node checks/agent-page-check.cjs http://localhost:3505
// It CREATES two agents and talks to one through the REAL /api/agents/:id/talk route, so start
// the real server with only the CLI faked (it echoes what it is sent), on a scratch home:
//   AGENT_CREATOR_HOME=<scratch folder> PORT=3505 node checks/mock-engine-server.mjs
const pw = require('playwright-core');
const base = process.argv[2] || 'http://localhost:3505';
let fails = 0;
const ok = (cond, label, extra = '') => { if (!cond) fails++; console.log((cond ? 'PASS ' : 'FAIL ') + label + (extra ? '  ' + extra : '')); };
const api = async (method, url, body) => {
  const r = await fetch(base + url, { method, headers: { 'content-type': 'application/json' }, body: body ? JSON.stringify(body) : undefined });
  if (!r.ok) throw new Error(`${method} ${url}: ${r.status}`);
  return r.json();
};
// The fake CLI answers "Echo: " + these words: markdown, then the block naming what it used.
const ASK = 'Here is **one** thing:\n\n1. `tax`\n<used>{"files":["knowledge.md","not-given.pdf"]}</used>';

async function one(kind, launch, created, draft) {
  console.log(`== ${kind} against ${base}`);
  const browser = await launch();
  const page = await browser.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  const talks = [];
  page.on('response', r => { if (/\/api\/agents\/[^/]+\/talk$/.test(r.url())) talks.push(r.status()); if (r.status() >= 400 && process.env.TRACE) console.log('.. ' + r.status() + ' ' + r.url()); });

  page.on('console', m => { if (m.type() === 'error' && !/favicon\.ico$/.test(m.location().url || '')) errors.push(m.text() + ' ' + (m.location().url || '')); });
  await page.goto(`${base}/agents/${encodeURIComponent(created)}`);
  await page.waitForSelector('#views:not([hidden])', { timeout: 8000 }).catch(async e => {
    console.log('.. page shows:', await page.$eval('#name', n => n.textContent), errors.join(' | '));
    throw e;
  });
  const edit = await page.$eval('#edit', e => ({ href: e.getAttribute('href'), hidden: e.hidden }));
  ok(!edit.hidden && edit.href === `/new?agent=${encodeURIComponent(created)}`, `C9 ${kind}: Edit (top right) goes back to the build screen`, JSON.stringify(edit));
  await page.waitForSelector('#profile dt', { timeout: 8000 });   // drawn from the capability map, after the page
  const labels = await page.$$eval('#profile dt', d => d.map(x => x.textContent));
  ok(labels.join('|') === 'Good at|Medium|Not trained for', `P12 ${kind}: Profile shows the three words`, labels.join('|'));
  ok(await page.$eval('#name', e => e.textContent) === 'Tax Helper', `G1 ${kind}: name on the page`);
  await page.click('#tab-dna');
  const h2 = await page.$$eval('#dna:not([hidden]) h2', d => d.map(x => x.textContent));
  ok(h2.join('|') === 'Instructions|Made from|RAG files|Quality', `G2 ${kind}: DNA in order`, h2.join('|'));
  ok(await page.$eval('#profile', e => e.hidden), `G2 ${kind}: one view at a time`);
  ok(await page.isVisible('#talk-box') && await page.$eval('#not-yet', e => e.hidden), `G4 ${kind}: a created agent has the talk box`);

  const before = (await api('GET', `/api/agents/${created}`)).talk.length;
  await page.fill('#talk-box', ASK);
  await page.press('#talk-box', 'Enter');
  await page.waitForFunction(() => { const a = document.querySelector('#talk-log .agent:last-child'); return a && !a.classList.contains('wait') && a.querySelector('.md strong'); }, null, { timeout: 8000 });
  await page.waitForTimeout(200);   // the footer goes in right after the last words
  const r = await page.$eval('#talk-log', l => { const a = l.querySelector('.agent:last-child'); return { you: [...l.querySelectorAll('.you')].pop()?.textContent, strong: a.querySelectorAll('strong').length, code: a.querySelectorAll('code').length, ol: a.querySelectorAll('ol').length, text: a.querySelector('.md').textContent, used: [...a.querySelectorAll('.used:not(.own)')].map(u => u.textContent) }; });
  ok(talks.length === 1 && talks[0] === 200, `G4 ${kind}: the real talk route answered`, JSON.stringify(talks));
  ok(r.you === ASK, `G4 ${kind}: your line shows`);
  ok(r.strong === 1 && r.code === 1 && r.ol === 1 && !r.text.includes('**') && !r.text.includes('<used>'), `F14 ${kind}: the answer is formatted markdown, the block never shows`, JSON.stringify(r));
  // This agent was given no files, so neither name may show: the server keeps only what the agent has
  // (agents.test.mjs 'G4/F14'), and nothing used → no line (agent-page.test.mjs usedLine).
  ok(r.used.length === 0, `F14 ${kind}: it never claims a file it was not given (no "Used ·" line)`, JSON.stringify(r.used));
  const kept = (await api('GET', `/api/agents/${created}`)).talk;
  ok(kept.length === before + 2 && kept.at(-1).who === 'agent', `G4 ${kind}: the talk is saved with the agent`, String(kept.length));
  await page.reload();
  await page.waitForSelector('#talk-log .agent .md', { timeout: 8000 });
  ok(await page.$$eval('#talk-log .agent', d => d.length) === kept.filter(t => t.who === 'agent').length, `G4 ${kind}: after a reload the talk is still there`);

  // A draft never opens on its page: it goes straight on to agent design (agent-page.html, designHref).
  await page.goto(`${base}/agents/${encodeURIComponent(draft)}`);
  await page.waitForURL(u => u.pathname === '/new' && u.searchParams.get('agent') === draft, { timeout: 8000 }).catch(() => {});
  const at = new URL(page.url());
  ok(at.pathname === '/new' && at.searchParams.get('agent') === draft, `G4 ${kind}: a draft opens in agent design (/new?agent=…), never with a talk box`, page.url());

  // L3: Delete, last in DNA. Cancel and Esc change nothing; Delete goes Home and the agent is gone.
  const doomed = (await api('POST', '/api/agents')).id;
  await api('PUT', `/api/agents/${doomed}/draft`, { name: 'Test One' });
  await api('POST', `/api/agents/${doomed}/save`);
  await page.goto(`${base}/agents/${encodeURIComponent(doomed)}`);
  await page.waitForSelector('#views:not([hidden])', { timeout: 8000 });
  await page.click('#tab-dna');
  await page.waitForSelector('#dna .part.delete .act', { timeout: 8000 });
  ok(await page.$eval('#dna > .part:last-child .act', b => b.textContent) === 'Delete Test One…', `L3 ${kind}: one quiet "Delete Test One…", last in DNA`);
  await page.click('#dna .part.delete .act');
  const sheet = await page.$eval('#delete-panel', p => ({ h: p.querySelector('h2').textContent, notes: [...p.querySelectorAll('.note:not(.err)')].map(n => n.textContent), btns: [...p.querySelectorAll('.actions button')].map(b => b.textContent), focus: document.activeElement.textContent }));
  ok(sheet.h === 'Delete Test One?' && sheet.notes.join('|') === 'Your files on this Mac aren’t touched.|This can’t be undone.' && sheet.btns.join('|') === 'Cancel|Delete Test One' && sheet.focus === 'Cancel', `L3 ${kind}: the sheet in the build notes' words, Cancel has focus`, JSON.stringify(sheet));
  await page.keyboard.press('Escape');
  ok(!(await page.$('#delete-panel')) && await page.isVisible('#dna'), `L3 ${kind}: Esc changes nothing`);
  await page.click('#dna .part.delete .act'); await page.click('#delete-panel .act:not(.danger)');
  ok(!(await page.$('#delete-panel')) && (await fetch(`${base}/api/agents/${doomed}`)).ok, `L3 ${kind}: Cancel changes nothing`);
  await page.click('#dna .part.delete .act'); await page.click('#delete-panel .act.danger');
  await page.waitForURL(u => u.pathname === '/', { timeout: 8000 }).catch(() => {});
  ok(new URL(page.url()).pathname === '/' && (await fetch(`${base}/api/agents/${doomed}`)).status === 404, `L3 ${kind}: Delete goes Home and the agent is gone`, page.url());
  await page.reload();
  await page.waitForTimeout(500);
  ok(!(await page.content()).includes('Test One'), `L3 ${kind}: after a reload it isn't on the home`);

  ok(errors.length === 0, `${kind}: no page errors`, errors.slice(0, 3).join(' | '));
  // Last, on purpose: its 404 is the point.
  await page.goto(`${base}/agents/no-such-agent`);
  await page.waitForFunction(() => document.getElementById('name').textContent.length > 0, null, { timeout: 8000 });
  ok(/isn.t here/.test(await page.$eval('#name', e => e.textContent)), `${kind}: an unknown agent says it isn't here`);
  await browser.close();
}

(async () => {
  const created = (await api('POST', '/api/agents')).id;
  await api('PUT', `/api/agents/${created}/draft`, { name: 'Tax Helper', instructions: 'You help with **taxes**.' });
  await api('POST', `/api/agents/${created}/save`);
  const draft = (await api('POST', '/api/agents')).id;
  await api('PUT', `/api/agents/${draft}/draft`, { name: 'Half Done' });
  await one('chrome', () => pw.chromium.launch({ channel: 'chrome' }), created, draft);
  await one('webkit', () => pw.webkit.launch(), created, draft);
  console.log(fails ? `${fails} FAILED` : 'ALL PASS');
  process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
