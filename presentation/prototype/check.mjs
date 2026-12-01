// Opens agent-creator-prototype.html from disk in Chrome, offline, and walks the core flow:
// Home -> + -> pick the folder -> Sketcher -> Build -> Create -> the agent's page (Profile / DNA) -> Talk -> Where from,
// then Settings. Fails on any console error, page error, prototype warning, or request that is not file:/data:.
//   node presentation/prototype/check.mjs [--shots DIR]
import { mkdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createRequire } from 'node:module';

const here = dirname(fileURLToPath(import.meta.url));
const { chromium } = createRequire(join(here, 'package.json'))('playwright-core');
const FILE = join(here, 'agent-creator-prototype.html');
const shotsAt = process.argv.indexOf('--shots');
const SHOTS = shotsAt > 0 ? resolve(process.argv[shotsAt + 1]) : null;
if (SHOTS) mkdirSync(SHOTS, { recursive: true });

const problems = [];
const browser = await chromium.launch({ channel: 'chrome' });
const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: SHOTS ? 2 : 1 });
await context.setOffline(true);
const page = await context.newPage();
page.on('console', m => { if (m.type() === 'error' || (m.type() === 'warning' && m.text().startsWith('prototype:'))) problems.push(`console ${m.type()}: ${m.text()}`); });
page.on('crash', () => problems.push('the page crashed'));
let finished = false;
browser.on('disconnected', () => { if (!finished) problems.push('the browser went away'); });
const t0 = Date.now();
page.on('close', () => { if (!finished) problems.push(`the page closed after ${Math.round((Date.now() - t0) / 1000)} s`); });
context.on('page', p => problems.push('a new page opened: ' + p.url()));
page.on('framenavigated', f => { if (f === page.mainFrame() && process.env.DEBUG) console.log('  nav', f.url().replace(/^.*\.html/, '')); });
page.on('pageerror',e => problems.push('page error: ' + e.message));
page.on('request', r => { if (!/^(file|data|blob):/.test(r.url())) problems.push('network: ' + r.url()); });

const url = pathToFileURL(FILE).href;
const step = async (name, fn) => {
  process.stdout.write(name + ' … ');
  try { await fn(); console.log('ok'); } catch (e) { console.log('FAILED'); problems.push(`${name}: ${e.message.split('\n')[0]}`);
    if (SHOTS) await page.screenshot({ path: join(SHOTS, 'failed.png') }).catch(() => {});
    throw e; }
  if (SHOTS) await page.screenshot({ path: join(SHOTS, name.replace(/\W+/g, '-').toLowerCase() + '.png') });
};
const hash = () => page.evaluate(() => location.hash);

try {
  await step('home', async () => {
    await page.goto(url);
    await page.locator('#rows .row').first().waitFor();
    const n = await page.locator('#rows .row').count();
    if (n !== 3) throw new Error(`${n} agents on Home, want 3`);
    await page.waitForTimeout(1200);
  });
  await step('new agent', async () => {
    await page.click('#plus');
    await page.waitForFunction(() => location.hash === '#/new');
    await page.locator('#pick').waitFor();
    await page.waitForTimeout(1200);
  });
  await step('files go home', async () => {
    await page.click('#pick');
    await page.waitForFunction(() => /agent=/.test(location.hash));
    await page.waitForTimeout(3000);
  });
  await step('sketcher', async () => {
    await page.locator('#handle').waitFor({ state: 'visible', timeout: 15000 });
    await page.click('#handle');
    await page.locator('#sketcher-box').waitFor({ state: 'visible' });
    if (!(await page.inputValue('#sketcher-box'))) throw new Error('the first message is not in the box');
    await page.focus('#sketcher-box');
    await page.keyboard.press('Enter');
    await page.locator('.card.build button').waitFor({ timeout: 15000 });
    await page.waitForTimeout(800);
  });
  await step('build', async () => {
    await page.click('.card.build button');
    await page.locator('.card.create button:not([disabled])').waitFor({ timeout: 30000 });
    await page.waitForTimeout(1500);
  });
  await step('create', async () => {
    await page.click('.card.create button');
    await page.waitForFunction(() => location.hash.startsWith('#/agents/'), null, { timeout: 15000 });
    await page.locator('#views:not([hidden])').waitFor({ timeout: 15000 });
    await page.waitForTimeout(1000);
  });
  await step('dna', async () => {
    await page.click('#tab-dna');
    await page.locator('#dna:not([hidden])').waitFor();
    await page.waitForTimeout(800);
    await page.click('#tab-profile');
  });
  await step('talk', async () => {
    await page.locator('#talk:not([hidden])').waitFor();
    if (!(await page.inputValue('#talk-box'))) throw new Error('the question is not in the box');
    await page.focus('#talk-box');
    await page.keyboard.press('Enter');
    await page.getByText('Where from', { exact: false }).first().waitFor({ timeout: 15000 });
    await page.waitForTimeout(800);
  });
  await step('back home', async () => {
    await page.click('a.back');
    await page.waitForFunction(() => location.hash === '#/');
    await page.locator('#rows .row').nth(3).waitFor();
  });
  await step('settings', async () => {
    await page.click('#settings');
    await page.waitForFunction(() => location.hash === '#/settings');
    await page.locator('#instructions').waitFor();
    await page.waitForTimeout(800);
  });
} catch { /* told below */ }
finished = true;
await browser.close();
if (problems.length) { console.log('\nPROBLEMS:\n' + [...new Set(problems)].join('\n')); process.exit(1); }
console.log('\nall good: no console errors, no network');
