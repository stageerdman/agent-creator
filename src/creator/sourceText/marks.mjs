// What a file's `text` mark means. One field: "ok" or a reason. This table
// says how bad each reason is, the one plain line the screen shows for it
// (Jony's words, design-jony.md §3.4) and which fixes the gate offers, so
// the server, the Sketcher and the screen all say the same thing.

import { extensionOf } from "../intake/kinds.mjs";

const FAILED = "failed";
const DOUBTFUL = "doubtful";
// Left out on its own: nothing the user can fix here, so it never asks for a
// click and never counts toward "need you" (G4). The row still says why.
const LEFT_OUT = "left-out";

const REASONS = {
  "broken-doc": [LEFT_OUT, "Couldn't open it · left out", []],
  "pages-no-preview": [LEFT_OUT, "Couldn't read this Pages file · left out · Export it as PDF and drop it here", []],
  "not-readable-yet": [LEFT_OUT, "Can't read {ext} files yet · still on this Mac", []],
  // A read file the user left out because only its first sound track was read (G20).
  "first-track-only": [LEFT_OUT, "Only the first sound track was read · left out", []],
  "no-transcriber": [FAILED, "The transcriber isn't on this Mac", ["leave-out"]],
  "needs-internet": [FAILED, "Needs the internet once to get the speech reader", ["try-again", "leave-out"]],
  "unreadable-media": [FAILED, "This file can't be played · another copy of it may work", ["leave-out", "fix-text"]],
  "no-audio": [FAILED, "No sound in this video", ["leave-out", "fix-text"]],
  "transcribe-timeout": [FAILED, "Took too long twice and was stopped", ["leave-out", "fix-text"]],
  empty: [FAILED, "No words in it", ["leave-out", "fix-text"]],
  "scanned-pdf": [FAILED, "Pictures of pages, no text in them", ["read-with-claude", "leave-out", "fix-text"]],
  "unreadable-pdf": [FAILED, "This PDF is locked or broken · an unlocked copy may work", ["leave-out", "fix-text"]],
  binary: [FAILED, "Not a kind of file it can read · save it as PDF or text", ["leave-out", "fix-text"]],
  "little-speech": [DOUBTFUL, "Very little speech: mostly music or silence", ["keep", "leave-out", "fix-text"]],
  "low-confidence": [DOUBTFUL, "Hard to make out: maybe another language or poor sound", ["keep", "leave-out", "fix-text"]],
  "partly-scanned": [DOUBTFUL, "Some pages are pictures, their text is missing", ["keep", "read-with-claude", "leave-out", "fix-text"]],
  "garbled-pdf": [DOUBTFUL, "Some text came out as junk", ["keep", "leave-out", "fix-text"]],
  "bad-encoding": [DOUBTFUL, "Some letters came out wrong", ["keep", "leave-out", "fix-text"]],
};

// "media" is the mark the automatic copy step leaves on audio and video:
// not transcribed yet. Only a workflow run transcribes (it is slow).
export const PENDING = "media";

// → "ok" | "doubtful" | "failed" | "left-out" | "pending". No mark yet is pending too.
export function levelOf(mark) {
  if (mark === "ok") return "ok";
  if (!mark || mark === PENDING) return "pending";
  return REASONS[mark]?.[0] ?? FAILED;
}

// `path` fills in the file's extension where the line names it.
const extensionLabel = (path) => (extensionOf(path) ? `.${extensionOf(path)}` : "these");
export const whyOf = (reason, path = "") =>
  (REASONS[reason]?.[1] ?? "No text could be read from it").replace("{ext}", extensionLabel(path));
export const fixesOf = (reason) => REASONS[reason]?.[2] ?? ["leave-out", "fix-text"];
export const isDoubtful = (mark) => levelOf(mark) === DOUBTFUL;

// Where a transcript turns doubtful. Set from the research and the Phase 1
// live run (good speech: 140+ words a minute, confidence 0.97-0.99).
export const LIMITS = {
  littleSpeechWpm: 20,
  lowConfidenceMean: 0.6,
  lowConfidenceShare: 0.3, // share of sentences under `lowSentence`
  lowSentence: 0.5,
  badEncodingShare: 0.01, // share of U+FFFD in a text file
};

// Seconds of audio per second of work on this Mac (Phase 1: 60 s in ~3 s
// after a ~3 s model load). Timeouts are generous: a stuck run is rare.
export const SPEED = { factor: 20, loadSec: 3 };

export const etaSecOf = (durationSec) => (durationSec ? Math.ceil(SPEED.loadSec + durationSec / SPEED.factor) : null);
export const timeoutSecOf = (durationSec) => (durationSec ? 300 + Math.ceil(durationSec / 2) : 1800);
