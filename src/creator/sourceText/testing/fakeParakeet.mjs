// A stand-in for the Parakeet CLI in tests:
// `node fakeParakeet.mjs <scenarios> <file>... --output-format json --output-dir D --output-template {index} ...`.
// `<scenarios>` is one scenario, or one per file joined by commas. Like
// parakeet-mlx 0.5.2 it loads once, reads the files in order, writes each
// one's JSON (the shape recorded live, the words here are made up) or prints
// "Error transcribing file <path>: …", draws one bar across the batch, and
// exits 0 either way.

import { writeFileSync } from "node:fs";
import { join } from "node:path";

const [scenarioList, ...rest] = process.argv.slice(2);
const firstFlag = rest.findIndex((arg) => arg.startsWith("--"));
const files = rest.slice(0, firstFlag);
const args = rest.slice(firstFlag);
const flag = (name) => args[args.indexOf(name) + 1];
const scenarios = scenarioList.split(",");

const sentence = (text, start, end, confidence) => ({ text, start, end, duration: end - start, confidence, tokens: [] });
const transcript = (sentences) => ({ text: sentences.map((one) => one.text).join(" "), sentences });

const good = [
  sentence("Welcome to the first lesson about bread.", 0.4, 3.2, 0.98),
  sentence("Flour, water, salt and time are all you need.", 3.5, 7.1, 0.97),
  sentence("Next we shape the dough.", 12.0, 14.0, 0.99),
];

// The bar's frame as rich draws it into a pipe with TTY_COMPATIBLE=1, the file name holding a percent too.
const bar = (index, percentOfFile) => {
  const percent = Math.round(((index + percentOfFile / 100) / files.length) * 100);
  process.stdout.write(`\r\x1b[2K⠋ Processing 50% off.m4a... ━━━ ${percent}% 0:00:01`);
};

const forFile = (index) => {
  const writeJson = (json) => writeFileSync(join(flag("--output-dir"), `${flag("--output-template").replace("{index}", index + 1)}.json`), JSON.stringify(json));
  const fail = (message) => console.log(`Error transcribing file ${files[index]}: ${message}`);
  return {
    ok: () => writeJson(transcript(good)),
    progress: () => {
      for (const percent of [0, 40, 40, 30, 90]) bar(index, percent);
      writeJson(transcript(good));
    },
    "low-confidence": () => writeJson(transcript(good.map((one) => ({ ...one, confidence: 0.3 })))),
    "few-words": () => writeJson(transcript([sentence("Hello.", 30, 31, 0.9)])),
    empty: () => writeJson({ text: "", sentences: [] }),
    "no-json": () => fail("Failed to load audio from\n  the file: Invalid data found when processing input"),
    "no-audio": () => fail("Failed to load audio: Output file does not\n contain any stream"),
  };
};

const scenarioOf = (index) => scenarios[index] ?? scenarios[0];

if (scenarios.includes("no-model")) {
  console.log("Error loading model mlx-community/parakeet-tdt-0.6b-v3");
} else {
  for (const [index] of files.entries()) {
    if (scenarioOf(index) === "hang") {
      bar(index, 0);
      setInterval(() => {}, 1000);
      break;
    }
    forFile(index)[scenarioOf(index)]();
    if (index + 1 < files.length) bar(index + 1, 0);
  }
}
