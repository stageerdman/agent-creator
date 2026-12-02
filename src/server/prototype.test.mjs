// The one-file HTML prototype (presentation/prototype/agent-creator-prototype.html):
// static checks always; the browser walk (check.mjs: no console errors, no network) when Chrome and playwright-core are here.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const dir = join(root, 'presentation', 'prototype');
const FILE = join(dir, 'agent-creator-prototype.html');
const html = existsSync(FILE) ? readFileSync(FILE, 'utf8') : null;

test('prototype: one file, nothing loaded from elsewhere', { skip: !html && 'not built' }, () => {
  assert.match(html, /^<!doctype html>/i);
  assert.doesNotMatch(html, /<link[^>]+rel="stylesheet"/i, 'no stylesheet links');
  assert.doesNotMatch(html, /\b(src|href)="(?!data:|#)[^"]+"/i, 'no src/href outside data: or #');
  assert.doesNotMatch(html, /url\(\s*['"]?(https?:|\/\/)/i, 'no remote url() in css');
  assert.doesNotMatch(html, /@import/i);
  assert.equal((html.match(/<script>/g) || []).length, 1, 'one inline script');
});

test('prototype: the dummy data block sits at the top', { skip: !html && 'not built' }, () => {
  const at = html.indexOf('DUMMY DATA'), pages = html.indexOf('__PROTOTYPE_PAGES__');
  assert.ok(at > 0 && at < 1500, 'DUMMY DATA marker near the top');
  assert.ok(html.indexOf('END DUMMY DATA') < pages, 'the data block ends before the app pages');
});

test('prototype: the pages are the app’s own (styles, words)', { skip: !html && 'not built' }, () => {
  const pub = join(root, 'src', 'server', 'public');
  const css = readFileSync(join(pub, 'app-background.css'), 'utf8');
  const asStored = s => JSON.stringify(s).slice(1, -1).replace(/</g, '\\u003c');
  assert.ok(html.includes(asStored(css.slice(0, 200))), 'app-background.css is in it');
  for (const word of ['Select Folder', 'Sketcher', 'Not finished yet. Open the Sketcher to finish, then talk to it here.',
    'We have enough knowledge to build a proper agent.', 'Are you satisfied with the agent?']) assert.ok(html.includes(word), word);
  for (const gone of ['Not created yet', 'Past talks', 'Replaced below']) assert.ok(!html.includes(gone), gone);
});

test('prototype: the tab shows the app’s logo (16 and 32 px marks, inlined)', { skip: !html && 'not built' }, () => {
  for (const size of [16, 32]) {
    const b64 = readFileSync(join(root, 'design', 'logo', 'png', `agent-creator-${size}.png`)).toString('base64');
    const tag = `<link rel="icon" type="image/png" sizes="${size}x${size}" href="data:image/png;base64,${b64}">`;
    assert.ok(html.includes(JSON.stringify(tag).slice(1, -1).replace(/</g, '\\u003c')), `${size} px mark`);
  }
  assert.match(readFileSync(join(dir, 'src', 'runtime.js'), 'utf8'), /document\.write\(PAGES\.icons \+ '<title>'/, 'written into the head');
});

test('prototype: no prefilled boxes (a prototype shows only what the app shows)', { skip: !html && 'not built' }, () => {
  assert.ok(!/box\.value\s*=\s*I\./.test(html), 'a box is prefilled from the dummy data');
});

const pw = join(dir, 'node_modules', 'playwright-core');
const chrome = '/Applications/Google Chrome.app';
test('prototype: opens from disk with no console errors and no network (Chrome)',
  { skip: (!html && 'not built') || (!existsSync(pw) && 'npm install --prefix presentation/prototype') || (!existsSync(chrome) && 'no Chrome'), timeout: 600000 }, () => {
    const r = spawnSync(process.execPath, [join(dir, 'check.mjs')], { encoding: 'utf8', timeout: 590000 });
    assert.equal(r.status, 0, r.stdout + r.stderr);
  });
