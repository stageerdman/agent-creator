// A stand-in for the Parakeet CLI in tests:
// `node fakeParakeet.mjs <scenario> <file> --output-format json --output-dir D --output-template T ...`.
// It writes the JSON shape parakeet-mlx 0.5.2 writes (recorded live, the
// words here are made up) or prints what it prints when a file fails, and,
// like the real one, exits 0 either way.

import { writeFileSync } from "node:fs";
import { join } from "node:path";

const [scenario, , ...args] = process.argv.slice(2);
const flag = (name) => args[args.indexOf(name) + 1];
const writeJson = (json) => writeFileSync(join(flag("--output-dir"), `${flag("--output-template")}.json`), JSON.stringify(json));

const sentence = (text, start, end, confidence) => ({ text, start, end, duration: end - start, confidence, tokens: [] });
const transcript = (sentences) => ({ text: sentences.map((one) => one.text).join(" "), sentences });

const good = [
  sentence("Welcome to the first lesson about bread.", 0.4, 3.2, 0.98),
  sentence("Flour, water, salt and time are all you need.", 3.5, 7.1, 0.97),
  sentence("Next we shape the dough.", 12.0, 14.0, 0.99),
];

const scenarios = {
  ok: () => writeJson(transcript(good)),
  // The bar's frames as rich draws them into a pipe with TTY_COMPATIBLE=1, the file name holding a percent too.
  progress: () => {
    for (const percent of [0, 40, 40, 30, 90]) process.stdout.write(`\r\x1b[2K⠋ Processing 50% off.m4a... ━━━ ${percent}% 0:00:01`);
    writeJson(transcript(good));
  },
  "low-confidence": () => writeJson(transcript(good.map((one) => ({ ...one, confidence: 0.3 })))),
  "few-words": () => writeJson(transcript([sentence("Hello.", 30, 31, 0.9)])),
  empty: () => writeJson({ text: "", sentences: [] }),
  "no-json": () => console.log("Error: Failed to load audio from\n  /x/file.mp3: Invalid data found when processing input"),
  "no-audio": () => console.log("Error: Failed to load audio: Output file does not\n contain any stream"),
  "no-model": () => console.log("Error loading model mlx-community/parakeet-tdt-0.6b-v3"),
  hang: () => setInterval(() => {}, 1000),
};

scenarios[scenario]();
