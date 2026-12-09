// Opens agent-creator-prototype.html from disk in Chrome, offline, and walks the core flow in short scenes:
//   home:   Home lists the dummy agents; + goes to New agent
//   make:   pick the folder -> fireflies -> Sketcher -> Build -> Create -> the agent's page
//   talk:   the new agent's page: Profile / DNA, Talk -> Where from
//   settings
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

// What the presenter types (the README suggests the same lines); the boxes start empty, as in the app.
const DEMO_ASK = 'She coaches negotiation. Make her someone I can ask before a deal.';
const DEMO_TALK = 'They want my number first. Do I give it?';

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

const made = await scene('make', { hash: '#/new' }, async page => {
  await page.locator('#pick').waitFor();
  // A drop anywhere (the brief's "drop files"): the sample folder comes in, as with Select Folder.
  await page.evaluate(() => document.body.dispatchEvent(new DragEvent('drop', { bubbles: true, cancelable: true, dataTransfer: new DataTransfer() })));
  await page.waitForFunction(() => /agent=/.test(location.hash));
  await pause(page, 2500); await shot(page, '03_files_home');
  await page.locator('#handle').waitFor({ state: 'visible', timeout: 15000 });
  await page.click('#handle');
  await page.locator('#sketcher-box').waitFor({ state: 'visible' });
  // As in the app: the box starts empty, with its placeholder.
  if (await page.inputValue('#sketcher-box')) throw new Error('the Sketcher box is not empty');
  await page.focus('#sketcher-box');
  await page.keyboard.type(DEMO_ASK);
  await page.keyboard.press('Enter');
  await page.locator('.card.build button').waitFor({ timeout: 15000 });
  await pause(page, 800); await shot(page, '04_sketch');
  await page.click('.card.build button');
  // The real Build reads every file first: "Reading ‹file› · k of n".
  await page.getByText(/^Reading .+ · \d+ of 10/).first().waitFor({ timeout: 15000 });
  await page.locator('.card.create button:not([disabled]):not([aria-disabled="true"])').waitFor({ timeout: 30000 });
  await pause(page, 800); await shot(page, '05_built');
  await page.click('.card.create button');
  await page.waitForFunction(() => location.hash.startsWith('#/agents/'), null, { timeout: 15000 });
  await page.locator('#views:not([hidden])').waitFor({ timeout: 15000 });
  return { hash: await page.evaluate(() => location.hash), state: await page.evaluate(() => sessionStorage.getItem('proto.state')) };
});

if (made) await scene('talk', made, async page => {
  await page.locator('#views:not([hidden])').waitFor({ timeout: 15000 });
  await pause(page, 1000); await shot(page, '06_profile');
  await page.click('#tab-dna');
  await page.locator('#dna:not([hidden])').waitFor();
  await page.getByText('References · ', { exact: false }).first().waitFor({ timeout: 10000 });
  await pause(page, 800); await shot(page, '07_dna');
  await page.click('#tab-profile');
  await page.locator('#talk:not([hidden])').waitFor();
  if (await page.inputValue('#talk-box')) throw new Error('the Talk box is not empty');
  await page.focus('#talk-box');
  await page.keyboard.type(DEMO_TALK);
  await page.keyboard.press('Enter');
  await page.getByText('Where from', { exact: false }).first().waitFor({ timeout: 15000 });
  await pause(page, 800); await shot(page, '08_talk');
  // "Used · ‹file›" is a link that opens DNA.
  await page.locator('p.used a').first().click();
  await page.locator('#dna:not([hidden])').waitFor();
  await page.click('#tab-profile');
  await page.click('a.back');
  await page.waitForFunction(() => location.hash === '#/');
  await page.locator('#rows .row').nth(3).waitFor();
});

// A Home agent's DNA: its instructions, Made from, Quality; Remove → the Undo line; Add… → read, no Paused.
await scene('home-dna', { hash: '#/agents/tomas-varga' }, async page => {
  await page.locator('#views:not([hidden])').waitFor({ timeout: 15000 });
  await page.click('#tab-dna');
  await page.locator('#dna:not([hidden])').waitFor();
  await page.getByText('References · ', { exact: false }).first().waitFor({ timeout: 10000 });
  // Only text on screen counts: each list keeps its empty line in the page, hidden.
  if (await page.locator('#dna').getByText('No instructions yet').filter({ visible: true }).count()) throw new Error('a Home agent has no instructions');
  if (await page.locator('#dna').getByText('No files yet').filter({ visible: true }).count()) throw new Error('Made from or Quality says No files yet');
  await pause(page, 800); await shot(page, '10_home_dna');
  for (const label of ['Remove set-lists-1998-2012.txt', 'Remove to-my-teacher.txt']) {
    await page.getByRole('button', { name: label, exact: true }).click();
    await page.getByText('still on this Mac', { exact: false }).first().waitFor({ timeout: 5000 });
  }
  if (await page.getByText('Couldn’t change it', { exact: false }).count()) throw new Error('Remove ended in an error');
  await page.locator('#dna input[type=file]').setInputFiles({ name: 'new-standards.txt', mimeType: 'text/plain', buffer: Buffer.from('Autumn Leaves, in G minor.') });
  await page.getByRole('button', { name: 'Remove new-standards.txt', exact: true }).waitFor({ timeout: 10000 });
  await page.waitForTimeout(300);
  if (await page.getByText('Paused', { exact: false }).count()) throw new Error('Add… ended in Paused');
});

await scene('settings', { hash: '#/settings' }, async page => {
  await page.locator('#instructions').waitFor();
  await page.locator('#can-do-part:not([hidden])').waitFor({ timeout: 5000 });
  const tools = await page.locator('#can-do-part ul.tools li').count();
  if (tools !== 10) throw new Error(`${tools} Sketcher tools under What it can do, want 10`);
  await pause(page, 800); await shot(page, '09_settings');
});

if (problems.length) { console.log('\nPROBLEMS:\n' + [...new Set(problems)].join('\n')); process.exit(1); }
console.log('\nall good: no console errors, no network');
