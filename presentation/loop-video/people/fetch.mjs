// Downloads the three opening photos (loop video v4) from Wikimedia Commons, as listed in
// updates/2026-12-01 PRESENTATION - OPEN/loop-video-script-v4.md, and prints each file's licence and author
// from the Commons API so SOURCES.md can be checked against the file pages.
//   node people/fetch.mjs
import { writeFile } from 'node:fs/promises';

const FILES = [
  ['obama.jpg', 'President Barack Obama.jpg'],
  ['robbins.jpg', 'Tony Robbins 1.jpg'],
  ['buffett.jpg', 'Warren Buffett at the 2015 SelectUSA Investment Summit (cropped).jpg'],
];
const UA = { 'user-agent': 'loop-video-photo-fetch/1.0 (one-off download of three free-licence portraits)' };
const here = new URL('./', import.meta.url);

for (const [out, title] of FILES) {
  const api = 'https://commons.wikimedia.org/w/api.php?action=query&format=json&prop=imageinfo&iiprop=url|size|extmetadata&titles=' + encodeURIComponent('File:' + title);
  const info = Object.values((await (await fetch(api, { headers: UA })).json()).query.pages)[0].imageinfo[0];
  const m = info.extmetadata, strip = s => (s?.value || '').replace(/<[^>]+>/g, '').trim();
  const img = Buffer.from(await (await fetch(info.url, { headers: UA })).arrayBuffer());
  await writeFile(new URL(out, here), img);
  console.log(JSON.stringify({ out, title, page: info.descriptionurl, size: `${info.width}x${info.height}`, bytes: img.length,
    licence: strip(m.LicenseShortName), artist: strip(m.Artist), credit: strip(m.Credit), date: strip(m.DateTimeOriginal) }, null, 1));
}
