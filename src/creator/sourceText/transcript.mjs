// Parakeet's JSON → a verdict and the Markdown copy. Pure: no process, no
// disk. JSON shape (parakeet-mlx 0.5.2): { text, sentences: [{ text, start,
// end, confidence }] }.

import { CantExtract } from "../errors.mjs";
import { LIMITS } from "./marks.mjs";

const PARAGRAPH_GAP_SEC = 2;
const PARAGRAPH_MAX_SEC = 60;

const wordCount = (text) => text.split(/\s+/).filter(Boolean).length;
const sentencesOf = (json) => (Array.isArray(json?.sentences) ? json.sentences : []);
const lengthOf = (json, durationSec) => durationSec || sentencesOf(json).at(-1)?.end || 0;

// → "ok" | "little-speech" | "low-confidence"; throws CantExtract("empty") when no words.
export function judgeTranscript(name, json, durationSec) {
  const text = typeof json?.text === "string" ? json.text.trim() : "";
  if (!text) throw new CantExtract(name, "empty");
  const minutes = lengthOf(json, durationSec) / 60;
  if (minutes > 0 && wordCount(text) / minutes < LIMITS.littleSpeechWpm) return "little-speech";
  return isLowConfidence(sentencesOf(json)) ? "low-confidence" : "ok";
}

function isLowConfidence(sentences) {
  const scores = sentences.map((one) => one.confidence).filter((score) => typeof score === "number");
  if (!scores.length) return false;
  const mean = scores.reduce((sum, score) => sum + score, 0) / scores.length;
  const lowShare = scores.filter((score) => score < LIMITS.lowSentence).length / scores.length;
  return mean < LIMITS.lowConfidenceMean || lowShare > LIMITS.lowConfidenceShare;
}

// 75 → "01:15"; 3725 → "1:02:05".
export function clockOf(seconds) {
  const total = Math.max(0, Math.floor(seconds));
  const pad = (n) => String(n).padStart(2, "0");
  const [h, m, s] = [Math.floor(total / 3600), Math.floor((total % 3600) / 60), total % 60];
  return h ? `${h}:${pad(m)}:${pad(s)}` : `${pad(m)}:${pad(s)}`;
}

// A new paragraph after a pause, or when one runs past a minute.
function paragraphsOf(sentences) {
  const paragraphs = [];
  for (const sentence of sentences) {
    const last = paragraphs.at(-1);
    const startsNew = !last || sentence.start - last.end > PARAGRAPH_GAP_SEC || sentence.start - last.start > PARAGRAPH_MAX_SEC;
    if (startsNew) paragraphs.push({ start: sentence.start, end: sentence.end, texts: [sentence.text.trim()] });
    else Object.assign(last, { end: sentence.end }).texts.push(sentence.text.trim());
  }
  return paragraphs;
}

// → "# name — transcript", a facts line, then one `[mm:ss]` paragraph each.
export function transcriptMarkdown(json, { name, durationSec, model }) {
  const facts = [durationSec ? `Length ${clockOf(durationSec)}` : null, model ? `model ${model}` : null].filter(Boolean);
  const sentences = sentencesOf(json).filter((one) => one.text?.trim());
  const body = sentences.length
    ? paragraphsOf(sentences).map((one) => `[${clockOf(one.start)}] ${one.texts.join(" ")}`)
    : [json.text.trim()];
  return [`# ${name} — transcript`, facts.join(" · "), ...body].filter(Boolean).join("\n\n") + "\n";
}
