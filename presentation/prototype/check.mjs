// Opens agent-creator-prototype.html from disk in Chrome, offline, and walks the core flow in short scenes:
//   home:   Home lists the dummy agents; + goes to New agent
//   make:   pick the folder -> fireflies -> Sketcher -> the one Build card -> the paced build -> chat with the new
//           agent on the left -> Finish -> the agent's page on Chat (one-card-build §11 where it applies)
//   agent:  Profile | DNA | Chat: event lines, green bubbles on the right, no old lines, Where from
//   home-agent: a Home agent answers with a source and has its own instructions
//   settings: the real Sketcher instructions and tools
// Fails on any console error, page error, prototype warning ("no dummy answer"), or request that is not file:/data:.
// A tab closed from outside (seen on some Macs: headless Chrome drops tabs after a few seconds) retries that scene.
//   node presentation/prototype/check.mjs [--shots DIR]
import { mkdirSync, existsSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createRequire } from 'node:module';

const here = dirname(fileURLToPath(import.meta.url));
const { chromium } = createRequire(join(here, 'package.json'))('playwright-core');
const FILE = join(here, 'agent-creator-prototype.html');
if (!existsSync(FILE)) { console.error('no prototype: run node presentation/prototype/build.mjs'); process.exit(1); }
const shotsAt = process.argv.indexOf('--shots');
const SHOTS = shotsAt > 0 ? resolve(process.argv[shotsAt + 1]) : null;
if (SHOTS) mkdirSync(SHOTS, { recursive: true });
const URL0 = pathToFileURL(FILE).href;
const pause = (page, ms) => (SHOTS ? page.waitForTimeout(ms) : Promise.resolve());
const shot = async (page, name) => { if (SHOTS) await page.screenshot({ path: join(SHOTS, name + '.png') }); };

const problems = [];
async function scene(name, { hash = '#/', state = null }, fn, tries = 6) {
  for (let k = 1; k <= tries; k++) {
    let browser;
    try { browser = await chromium.launch({ channel: 'chrome' }); } catch { console.log(`${name}: Chrome stopped while starting, again (${k})`); continue; }
    let closed = false, done = false, page = null;
    const mine = [];
    browser.on('disconnected', () => { if (!done) closed = true; });
    process.stdout.write(`${name} … `);
    try {
      const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: SHOTS ? 2 : 1 });
      await context.setOffline(true);
      if (state) await context.addInitScript(s => { if (!sessionStorage.getItem('proto.state')) sessionStorage.setItem('proto.state', s); }, state);
      page = await context.newPage();
      page.on('close', () => { if (!done) closed = true; });
      page.on('console', m => { if (m.type() === 'error' || (m.type() === 'warning' && m.text().startsWith('prototype:'))) mine.push(`${name}: console ${m.type()}: ${m.text()}`); });
      page.on('pageerror', e => mine.push(`${name}: page error: ${e.message}`));
      page.on('request', r => { if (!/^(file|data|blob):/.test(r.url())) mine.push(`${name}: network: ${r.url()}`); });
      await page.goto(URL0 + hash);
      const out = await fn(page);
      done = true; await browser.close().catch(() => {});
      if (mine.length) { console.log('FAILED'); problems.push(...mine); return null; }
      console.log('ok'); return out;
    } catch (e) {
      // The 'disconnected'/'close' events can arrive after the failed call, so the error's own words count too.
      const outside = closed || /Target (page, context or browser has been closed|closed)|Browser has been closed|browser has disconnected/i.test(e.message);
      done = true;
      if (outside) { console.log(`Chrome tab closed from outside, again (${k})`); await browser.close().catch(() => {}); continue; }
      if (SHOTS && page) await page.screenshot({ path: join(SHOTS, name + '-failed.png') }).catch(() => {});
      await browser.close().catch(() => {});
      console.log('FAILED'); problems.push(...mine, `${name}: ${e.message.split('\n')[0]}`); return null;
    }
  }
  console.log('FAILED'); problems.push(`${name}: the tab kept being closed from outside`); return null;
}

await scene('home', {}, async page => {
  await page.locator('#rows .row').first().waitFor();
  const n = await page.locator('#rows .row').count();
  if (n !== 3) throw new Error(`${n} agents on Home, want 3`);
  await pause(page, 1200); await shot(page, '01_home');
  await page.click('#plus');
  await page.waitForFunction(() => location.hash === '#/new');
  await page.locator('#pick').waitFor();
  await pause(page, 1200); await shot(page, '02_new');
});

// What the eye sees: visible text of an element (hidden children excluded), and a few looks (one-card-build §11).
const seen = (page, sel) => page.evaluate(s => { const el = document.querySelector(s); return el ? el.innerText : ''; }, sel);
const must = (ok, msg) => { if (!ok) throw new Error(msg); };
const say = async (page, box, text) => { await page.fill(box, text); await page.focus(box); await page.keyboard.press('Enter'); };
const youLook = (page, sel) => page.evaluate(s => {
  const el = [...document.querySelectorAll(s)].filter(x => !x.hidden).pop(); if (!el) return null;
  const c = getComputedStyle(el), r = el.getBoundingClientRect(), log = el.parentElement.getBoundingClientRect();
  return { right: log.right - r.right < r.left - log.left, bg: c.backgroundColor + ' ' + c.backgroundImage + ' ' + c.boxShadow };
}, sel);
const NEVER = /First words|Past talks|This talk|own view|no reference|Replaced below|Creating…|\bCreate\b(?! new skill)|Started \d|Built ·/;

const made = await scene('make', { hash: '#/new' }, async page => {
  await page.locator('#pick').waitFor();
  const D = await page.evaluate(() => window.PROTOTYPE_DATA.ines);
  // A drop anywhere (the brief's "drop files"): the sample folder comes in, as with Select Folder.
  await page.evaluate(() => document.body.dispatchEvent(new DragEvent('drop', { bubbles: true, cancelable: true, dataTransfer: new DataTransfer() })));
  await page.waitForFunction(() => /agent=/.test(location.hash));
  await pause(page, 2500); await shot(page, '03_files_home');
  await page.locator('#handle').waitFor({ state: 'visible', timeout: 15000 });
  await page.click('#handle');
  await page.locator('#sketcher-box').waitFor({ state: 'visible' });
  must(!(await page.inputValue('#sketcher-box')), 'the Sketcher box is prefilled (the app starts it empty)');
  await say(page, '#sketcher-box', D.ask);
  // The one Build card: the sentence and one green Build, nothing else.
  const build = page.locator('#sketcher-log .card.ask button');
  await build.waitFor({ timeout: 15000 });
  must(await page.locator('#sketcher-log .card.ask').count() === 1, 'more than one Build card');
  const card = await seen(page, '#sketcher-log .card.ask');
  must(card.includes('We have enough knowledge to build a proper agent.') && !/\d|min|on this Mac/.test(card), 'Build card words: ' + card);
  must((await build.innerText()).trim() === 'Build', 'the card button is not Build');
  must(!!(await youLook(page, '#sketcher-log > .you')).right, 'your message is not on the right');
  await pause(page, 800); await shot(page, '04_build_card');
  const t0 = Date.now();
  await build.click();
  await page.locator('#sketcher-log .event', { hasText: /^Build started · \d\d:\d\d/ }).waitFor({ timeout: 5000 });
  must(await page.locator('#sketcher-log .card.ask:not([hidden]) button').count() === 0, 'a pressed card still has a button');
  await pause(page, 3000); await shot(page, '05_building');
  // Built: the left side turns into the chat with Ines.
  await page.locator('#sketcher-log .event', { hasText: /^Agent built · \d\d:\d\d/ }).waitFor({ timeout: 40000 });
  must(Date.now() - t0 > 6000, 'the build ended too fast to follow (' + (Date.now() - t0) + ' ms)');
  await page.waitForFunction(n => document.querySelector('#sketcher-title').textContent === n, D.name);
  const panel = await seen(page, '#sketcher') + (await page.locator('#handle').innerText()) + (await page.getAttribute('#sketcher-box', 'placeholder'));
  must(!/Sketcher/.test(panel), 'Sketcher still shows after the build');
  const body = await seen(page, 'body'), old = body.match(NEVER);
  must(!old, 'old words on /new: ' + JSON.stringify(old && body.slice(Math.max(0, old.index - 60), old.index + 40)));
  must(await page.locator('#finish-slot .card.ask').count() === 0, 'the Finish card shows before the first answer');
  await pause(page, 1200); await shot(page, '06_agent_built');
  await say(page, '#sketcher-box', D.talk.ask);
  const finish = page.locator('#finish-slot .card.ask button');
  await finish.waitFor({ timeout: 15000 });
  must((await seen(page, '#finish-slot')).includes('Are you satisfied with the agent?'), 'Finish card words');
  await pause(page, 800); await shot(page, '07_finish_card');
  await finish.click();
  await page.waitForFunction(() => location.hash.startsWith('#/agents/') && /tab=chat/.test(location.hash), null, { timeout: 15000 });
  await page.locator('#views:not([hidden])').waitFor({ timeout: 15000 });
  return { hash: await page.evaluate(() => location.hash), state: await page.evaluate(() => sessionStorage.getItem('proto.state')) };
});

if (made) await scene('agent', made, async page => {
  await page.locator('#views:not([hidden])').waitFor({ timeout: 15000 });
  const tabs = await page.locator('[role=tablist] [role=tab]').allInnerTexts();
  must(tabs.join('|') === 'Profile|DNA|Chat', 'tabs: ' + tabs.join('|'));
  must(await page.getAttribute('#tab-chat', 'aria-selected') === 'true', 'Finish did not open the Chat tab');
  await page.locator('#talk-log .event', { hasText: /^Agent completed · / }).waitFor({ timeout: 10000 });
  const lines = await page.locator('#talk-log .event').allInnerTexts();
  must(/^Agent built/.test(lines[0]) && /^Agent completed/.test(lines.at(-1)), 'chat lines: ' + lines.join(' / '));
  must(!(await page.inputValue('#talk-box')), 'the Chat box is prefilled');
  const you = await youLook(page, '#talk-log .you');
  must(you && you.right && /216, 242, 106/.test(you.bg), 'your message is not a green bubble on the right');
  must(!NEVER.test(await seen(page, 'body')), 'old words on the agent page');
  await pause(page, 1000); await shot(page, '08_chat');
  await say(page, '#talk-box', 'And if they push back?');
  await page.locator('#talk-log .you').nth(1).waitFor({ timeout: 10000 });
  await page.getByText('Where from', { exact: false }).nth(1).waitFor({ timeout: 15000 });
  await pause(page, 1200); await shot(page, '09_chat_more');
  await page.click('#tab-profile');
  await page.locator('#profile:not([hidden])').waitFor();
  must(await page.locator('#profile textarea, #dna textarea').count() === 0, 'a box outside the Chat tab');
  must(!/ · from |in the material/.test(await seen(page, '#profile')), 'Profile still shows source notes');
  await pause(page, 1000); await shot(page, '10_profile');
  await page.click('#tab-dna');
  await page.locator('#dna:not([hidden])').waitFor();
  await pause(page, 800); await shot(page, '11_dna');
  await page.click('a.back');
  await page.waitForFunction(() => location.hash === '#/');
  await page.locator('#rows .row').nth(3).waitFor();
});

// A Home agent: its Chat answers and cites a source; its Profile and DNA have its own things.
await scene('home-agent', { hash: '#/agents/helen-okafor?tab=chat' }, async page => {
  await page.locator('#views:not([hidden])').waitFor({ timeout: 15000 });
  await say(page, '#talk-box', 'I have had a headache for two days.');
  await page.getByText('Where from', { exact: false }).first().waitFor({ timeout: 15000 });
  await page.click('#tab-dna');
  must(!/No instructions yet/.test(await seen(page, '#dna')), 'a Home agent has no instructions');
});

// A Home agent's DNA: Made from and Quality filled in; Remove → the Undo line; Add… → read, no Paused.
await scene('home-dna', { hash: '#/agents/tomas-varga' }, async page => {
  await page.locator('#views:not([hidden])').waitFor({ timeout: 15000 });
  await page.click('#tab-dna');
  await page.locator('#dna:not([hidden])').waitFor();
  await page.getByText('References · ', { exact: false }).first().waitFor({ timeout: 10000 });
  must(!/No files yet/.test(await seen(page, '#dna')), 'Made from or Quality says No files yet');
  for (const label of ['Remove set-lists-1998-2012.txt', 'Remove to-my-teacher.txt']) {
    await page.getByRole('button', { name: label, exact: true }).click();
    await page.getByText('still on this Mac', { exact: false }).first().waitFor({ timeout: 5000 });
  }
  must(!/Couldn’t change it/.test(await seen(page, 'body')), 'Remove ended in an error');
  await page.locator('#dna input[type=file]').first().setInputFiles({ name: 'new-standards.txt', mimeType: 'text/plain', buffer: Buffer.from('Autumn Leaves, in G minor.') });
  await page.getByRole('button', { name: 'Remove new-standards.txt', exact: true }).waitFor({ timeout: 10000 });
  await page.waitForTimeout(300);
  must(!/Paused/.test(await seen(page, 'body')), 'Add… ended in Paused');
});

await scene('settings', { hash: '#/settings' }, async page => {
  await page.locator('#instructions').waitFor();
  await page.waitForFunction(() => /You are the Sketcher/.test(document.querySelector('#instructions').value || document.querySelector('#instructions').textContent));
  await page.locator('#can-do-part:not([hidden])').waitFor({ timeout: 5000 });
  const tools = await page.locator('#can-do-part ul.tools li').count();
  must(tools === 10, `${tools} Sketcher tools under What it can do, want 10`);
  await pause(page, 800); await shot(page, '12_settings');
});

if (problems.length) { console.log('\nPROBLEMS:\n' + [...new Set(problems)].join('\n')); process.exit(1); }
console.log('\nall good: no console errors, no network');
