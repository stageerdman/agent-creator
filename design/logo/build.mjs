// Builds every Agent Creator logo export from the SVG sources.
// Run from anywhere: node design/logo/build.mjs   (or design/logo/build.sh)
//
//   16 px  <- src/agent-creator-16.svg   (hand-drawn: heart + halo only)
//   32 px  <- src/agent-creator-32.svg   (hand-drawn: heart + 2 nearest lights)
//   64 px  <- src/agent-creator-64.svg   (hand-drawn: heart + 3 nearest lights)
//   128+   <- agent-creator.svg          (the master)
//
// Writes png/, .build/AgentCreator.iconset/, AgentCreator.icns and preview.png.
// The .icns is written here in plain Node so the build works anywhere;
// build.sh re-makes it with Apple's iconutil when that is available.

import { readFileSync, writeFileSync, mkdirSync, rmSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Resvg } from '@resvg/resvg-js';

const here = dirname(fileURLToPath(import.meta.url));
const read = (p) => readFileSync(join(here, p), 'utf8');

const master = read('agent-creator.svg');
const mono = read('agent-creator-mono.svg');
const drawn = { 16: read('src/agent-creator-16.svg'), 32: read('src/agent-creator-32.svg'), 64: read('src/agent-creator-64.svg') };

// The drawing made for a point size (the 16, 32 and 64 are hand-drawn).
const drawingFor = (pt) => drawn[pt] ?? master;

function render(svg, px, opts = {}) {
  return new Resvg(svg, {
    fitTo: { mode: 'width', value: px },
    font: { loadSystemFonts: true, defaultFontFamily: 'Helvetica Neue' },
    ...opts,
  }).render();
}
const png = (svg, px) => render(svg, px).asPng();

// 1. png/
const sizes = [16, 32, 64, 128, 256, 512, 1024];
mkdirSync(join(here, 'png'), { recursive: true });
const byPx = {};
for (const px of sizes) {
  byPx[px] = png(drawingFor(px), px);
  writeFileSync(join(here, 'png', `agent-creator-${px}.png`), byPx[px]);
}

// 2. .build/AgentCreator.iconset (each @2x is the drawing of its point size at twice the pixels)
const iconset = join(here, '.build', 'AgentCreator.iconset');
rmSync(iconset, { recursive: true, force: true });
mkdirSync(iconset, { recursive: true });
const set = {};
for (const pt of [16, 32, 128, 256, 512]) {
  set[`${pt}`] = png(drawingFor(pt), pt);
  set[`${pt}@2x`] = png(drawingFor(pt), pt * 2);
  writeFileSync(join(iconset, `icon_${pt}x${pt}.png`), set[`${pt}`]);
  writeFileSync(join(iconset, `icon_${pt}x${pt}@2x.png`), set[`${pt}@2x`]);
}

// 3. AgentCreator.icns (PNG chunks, same pairing iconutil uses)
const chunks = [
  ['icp4', set['16']], ['ic11', set['16@2x']],
  ['icp5', set['32']], ['ic12', set['32@2x']],
  ['icp6', byPx[64]],
  ['ic07', set['128']], ['ic13', set['128@2x']],
  ['ic08', set['256']], ['ic14', set['256@2x']],
  ['ic09', set['512']], ['ic10', set['512@2x']],
];
const parts = chunks.map(([type, data]) => {
  const head = Buffer.alloc(8);
  head.write(type, 0, 'ascii');
  head.writeUInt32BE(data.length + 8, 4);
  return Buffer.concat([head, data]);
});
const body = Buffer.concat(parts);
const fileHead = Buffer.alloc(8);
fileHead.write('icns', 0, 'ascii');
fileHead.writeUInt32BE(body.length + 8, 4);
writeFileSync(join(here, 'AgentCreator.icns'), Buffer.concat([fileHead, body]));

// 4. preview.png: every size at actual pixels on light and on dark,
//    the 16 and 32 blown up 8x with hard pixels, and the one-colour mark.
const b64 = (buf) => `data:image/png;base64,${Buffer.from(buf).toString('base64')}`;

function pixelated(svg, px, scale) {
  const img = render(svg, px);
  const p = img.pixels;
  let out = '';
  for (let y = 0; y < px; y++) {
    for (let x = 0; x < px; x++) {
      const i = (y * px + x) * 4;
      const a = p[i + 3];
      if (!a) continue;
      // resvg pixels are premultiplied; undo that for the fill colour
      const c = (v) => Math.min(255, Math.round((v * 255) / a));
      out += `<rect x="${x * scale}" y="${y * scale}" width="${scale}" height="${scale}" fill="rgb(${c(p[i])},${c(p[i + 1])},${c(p[i + 2])})" fill-opacity="${(a / 255).toFixed(3)}"/>`;
    }
  }
  return out;
}

const items = [
  ...[16, 32, 64, 128, 256, 512].map((px) => ({ w: px, label: `${px}`, img: b64(byPx[px]) })),
  { w: 512, label: '1024 (shown at half)', img: b64(byPx[1024]) },
  { w: 128, label: '16 at 8x', pix: pixelated(drawn[16], 16, 8) },
  { w: 256, label: '32 at 8x', pix: pixelated(drawn[32], 32, 8) },
  { w: 128, label: 'one colour', mono: true },
];
const pad = 56, gap = 44, labelH = 44, rowH = 512 + labelH + pad * 2;
const width = pad * 2 + items.reduce((s, it) => s + it.w, 0) + gap * (items.length - 1);
const rows = [
  { name: 'Light', bg: '#F5F5F7', ink: '#1D1D1F', quiet: '#6E6E73', monoInk: '#1D1D1F' },
  { name: 'Dark', bg: '#1E1E1E', ink: '#F5F5F7', quiet: '#98989D', monoInk: '#E6EEE8' },
];

let sheet = `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${width}" height="${rowH * rows.length}" viewBox="0 0 ${width} ${rowH * rows.length}">`;
rows.forEach((row, r) => {
  const top = r * rowH;
  const base = top + pad + 512; // every icon sits on the same baseline
  sheet += `<rect x="0" y="${top}" width="${width}" height="${rowH}" fill="${row.bg}"/>`;
  sheet += `<text x="${pad}" y="${top + pad - 18}" font-family="Helvetica Neue, Helvetica, Arial" font-size="20" font-weight="600" fill="${row.ink}">Agent Creator · ${row.name}</text>`;
  let x = pad;
  for (const it of items) {
    const y = base - it.w;
    if (it.img) sheet += `<image x="${x}" y="${y}" width="${it.w}" height="${it.w}" xlink:href="${it.img}"/>`;
    if (it.pix) sheet += `<g transform="translate(${x} ${y})">${it.pix}</g>`;
    if (it.mono) {
      const inner = mono.replace(/^[\s\S]*?<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '').replace(/currentColor/g, row.monoInk);
      sheet += `<svg x="${x}" y="${y}" width="${it.w}" height="${it.w}" viewBox="100 100 824 824">${inner}</svg>`;
    }
    sheet += `<text x="${x + it.w / 2}" y="${base + 30}" text-anchor="middle" font-family="Helvetica Neue, Helvetica, Arial" font-size="16" fill="${row.quiet}">${it.label}</text>`;
    x += it.w + gap;
  }
});
sheet += '</svg>';
writeFileSync(join(here, 'preview.png'), new Resvg(sheet, { font: { loadSystemFonts: true, defaultFontFamily: 'Helvetica Neue' } }).render().asPng());

console.log(`Agent Creator logo: ${sizes.length} PNGs, iconset, AgentCreator.icns (${body.length + 8} bytes), preview.png`);
