// Builds agent-creator-prototype.html: the app's real pages (src/server/public) in one file, on dummy data.
//   npm install --prefix presentation/prototype     (once)
//   node presentation/prototype/build.mjs
// Each page's own <style>, <body> and module script are taken as they are; the scripts are bundled with
// their imports. `location` and `history` become the prototype's router (src/runtime.js), and fetch answers
// from the dummy data (src/dummy-data.js), the one block to swap.
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createRequire } from 'node:module';

const here = dirname(fileURLToPath(import.meta.url));
const pub = join(here, '..', '..', 'src', 'server', 'public');
const esbuild = createRequire(join(here, 'package.json'))('esbuild');
const OUT = join(here, 'agent-creator-prototype.html');

const PAGES = { home: 'agent-home.html', new: 'new-agent.html', agent: 'agent-page.html', settings: 'settings.html' };

function between(s, open, close, file) {
  const a = s.indexOf(open); if (a < 0) throw new Error(`${file}: no ${open}`);
  const b = s.indexOf(close, a + open.length); if (b < 0) throw new Error(`${file}: no ${close}`);
  return s.slice(a + open.length, b);
}

const fromPublic = {
  name: 'public',
  setup(b) { b.onResolve({ filter: /^\// }, args => ({ path: join(pub, args.path) })); },
};

async function bundle(code, file) {
  const r = await esbuild.build({
    stdin: { contents: code, resolveDir: pub, sourcefile: file, loader: 'js' },
    bundle: true, write: false, format: 'esm', splitting: false, target: 'es2022', charset: 'utf8',
    define: { location: '__PL', history: '__PH' }, plugins: [fromPublic], logLevel: 'silent',
  });
  return r.outputFiles[0].text;
}

// The app's logo in the tab, inlined: the same 16 and 32 px marks the app serves. The runtime writes them
// into the head with the page (inside the pages data, so the dummy data block stays at the top of the file).
const icon = size => `<link rel="icon" type="image/png" sizes="${size}x${size}" href="data:image/png;base64,`
  + readFileSync(join(pub, `favicon-${size}.png`)).toString('base64') + '">';
const pages = { css: readFileSync(join(pub, 'app-background.css'), 'utf8'), icons: icon(16) + icon(32) };
if (/url\(/.test(pages.css)) throw new Error('app-background.css has url(): inline it first');
for (const [key, file] of Object.entries(PAGES)) {
  const html = readFileSync(join(pub, file), 'utf8');
  const script = between(html, '<script type="module">', '</script>', file);
  const bodyAll = between(html, '<body>', '</body>', file);
  const body = bodyAll.slice(0, bodyAll.indexOf('<script type="module">'));
  if (/<script/.test(body)) throw new Error(`${file}: more than one script`);
  const style = between(html, '<style>', '</style>', file);
  if (/url\(\s*['"]?(?!data:)/.test(style)) throw new Error(`${file}: style loads a url()`);
  const js = await bundle(script, file);
  if (/<\/script|<!--/i.test(js)) throw new Error(`${file}: the bundle holds </script or <!--`);
  pages[key] = { title: between(html, '<title>', '</title>', file), style, body, script: js };
}

const asJs = x => JSON.stringify(x).replace(/</g, '\\u003c');   // U+2028/9 are fine in strings since ES2019
const data = readFileSync(join(here, 'src', 'dummy-data.js'), 'utf8');
const runtime = readFileSync(join(here, 'src', 'runtime.js'), 'utf8');
// The app's own built-ins, not dummy data: the Sketcher's default instructions and its tools (Settings shows both).
const creator = join(here, '..', '..', 'src', 'creator');
const { DEFAULT_INSTRUCTIONS } = await import(pathToFileURL(join(creator, 'creatorPrompt.mjs')).href);
const { SKETCHER_TOOLS } = await import(pathToFileURL(join(creator, 'sketcher', 'sketcherTools.mjs')).href);
const real = { sketcherInstructions: DEFAULT_INSTRUCTIONS, sketcherTools: SKETCHER_TOOLS };
const head = data + '\n/* ---- the app\'s pages, built from src/server/public (do not edit here) ---- */\n'
  + 'window.__PROTOTYPE_PAGES__ = ' + asJs(pages) + ';\n'
  + 'window.__PROTOTYPE_REAL__ = ' + asJs(real) + ';\n' + runtime;
if (/<\/script|<!--/i.test(head)) throw new Error('the head script holds </script or <!--');

const out = '<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n'
  + '<meta name="viewport" content="width=device-width, initial-scale=1">\n'
  + '<!-- Agent Creator prototype: one file, dummy data, no network. Built by presentation/prototype/build.mjs. -->\n'
  + '<script>\n' + head + '\n</script>\n';
writeFileSync(OUT, out);
console.log(`wrote ${OUT} (${Math.round(out.length / 1024)} KB)`);
