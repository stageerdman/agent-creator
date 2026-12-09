// The gate between reading a workflow's files and building from them: which
// files still need reading, which ones stop the run (Problems), and what a
// decision (keep / leave out / undo) does to a file. Pure: run.mjs and the
// routes save what these return.
//
// A decision lives on the file, so it holds for the whole agent (not per
// workflow): `decision: { fix, by: "user" | "ai" }`. Keep turns a doubtful
// mark into "ok" and remembers the reason in `kept`; leave-out flags the
// file (and turns an "ok" mark into "first-track-only", kept likewise), and
// since no builder takes a copy whose mark isn't "ok", it is out of every
// workflow. A new copy clears both (sourceText/memory.mjs freshMark).

import { createHash } from "node:crypto";
import { BadInput } from "../errors.mjs";
import { isSkillFeed, normalPath } from "../files.mjs";
import { kindOf } from "../intake/kinds.mjs";
import { fixesOf, levelOf, whyOf } from "../sourceText/marks.mjs";

export const WORKFLOWS = ["knowledge", "instructions", "skills"];

const FEED_OF = { knowledge: (feed) => feed === "rag", instructions: (feed) => feed === "instructions", skills: isSkillFeed };

export function requireWorkflow(name) {
  if (!WORKFLOWS.includes(name)) throw new BadInput(`No workflow "${name}": use ${WORKFLOWS.join(", ")}.`);
  return name;
}

// The files a workflow reads (a removed file is in none).
export const workflowFiles = (files, name) => files.filter((file) => !file.removed && file.feeds.some(FEED_OF[requireWorkflow(name)]));

export const isLeftOut = (file) => file.decision?.fix === "leave-out";
const STARTS = 300;

// Must this file be read (again)? `seenNow` is the original's size:mtime now.
export function needsReading(file, seenNow) {
  const level = levelOf(file.text);
  if (level === "pending") return true;
  if (level === "failed" && !isLeftOut(file)) return true;
  return Boolean(file.seen && seenNow && file.seen !== seenNow);
}

// What the gate shows a file as: audio, video, pdf, or text for the rest.
export function gateKind(path) {
  const kind = kindOf(path);
  return ["audio", "video", "pdf"].includes(kind) ? kind : "text";
}

// Why a file stops the run, or null. A file still pending after its read
// (no original to read) is a failed one: it has no copy.
function problemOf(file, start) {
  if (isLeftOut(file)) return null;
  const level = levelOf(file.text);
  if (level === "ok" || level === "left-out") return null;
  const reason = level === "pending" ? "no-copy" : file.text;
  return {
    path: file.path, name: file.name, kind: gateKind(file.path), level: level === "doubtful" ? "doubtful" : "failed",
    reason, why: whyOf(reason), start: start ? start.slice(0, STARTS) : null, fixes: fixesFor(file, reason),
  };
}

// Claude can only read a file that has an original to read.
const fixesFor = (file, reason) => fixesOf(reason).filter((fix) => fix !== "read-with-claude" || file.source);

// `starts`: Map<path, the copy's text> for files that have one. Every file
// the transcriber couldn't find is one grouped Problem: one fix for the pile.
export function problemsOf(files, starts = new Map()) {
  const problems = files.map((file) => problemOf(file, starts.get(file.path))).filter(Boolean);
  const missing = problems.filter((problem) => problem.reason === "no-transcriber");
  if (missing.length < 2) return problems;
  const grouped = { ...missing[0], path: null, name: null, paths: missing.map((problem) => problem.path), start: null };
  return [...problems.filter((problem) => problem.reason !== "no-transcriber"), grouped];
}

// Continue is possible once nothing is left to decide.
export const isClear = (files) => problemsOf(files).length === 0;

const FIXES = ["keep", "leave-out", "undo"];
export const AI_FIXES = ["keep", "leave-out"];

function decided(file, fix, by) {
  const level = levelOf(file.text);
  if (fix === "keep" && level === "doubtful") return { ...file, text: "ok", kept: file.text, decision: { fix, by } };
  // A read file whose sound tracks couldn't be mixed may be left out too
  // (G20): like keep in reverse, its "ok" mark goes, so no builder takes it.
  if (fix === "leave-out" && level === "ok" && file.firstTrackOf) {
    return { ...file, text: "first-track-only", kept: file.text, decision: { fix, by } };
  }
  if (fix === "leave-out" && (level === "doubtful" || level === "failed")) return { ...file, decision: { fix, by } };
  if (fix === "undo" && file.decision) return undone(file);
  return null;
}

// Undo puts back the mark keep or leave-out replaced (remembered in `kept`).
const undone = ({ decision, kept, ...file }) => (kept ? { ...file, text: kept } : file);

// Applies one fix to `paths`. The user's fix must fit each file (BadInput
// otherwise); the AI's is skipped where it doesn't fit, and it never changes
// a decision the user made. → { files, changed: [paths] }.
export function decide(files, paths, fix, by = "user") {
  const ai = by === "ai";
  if (!(ai ? AI_FIXES : FIXES).includes(fix)) throw new BadInput(`\`fix\` must be one of ${FIXES.join(", ")}.`);
  const wanted = new Set(paths.map(normalPath));
  const changed = [];
  const next = files.map((file) => {
    if (!wanted.has(file.path) || (ai && file.decision?.by === "user")) return file;
    const after = decided(file, fix, by);
    if (!after && !ai) throw new BadInput(`"${file.path}" can't take "${fix}" now.`);
    if (!after) return file;
    changed.push(file.path);
    return after;
  });
  const unknown = [...wanted].filter((path) => !files.some((file) => file.path === path));
  if (unknown.length && !ai) throw new BadInput(`No file "${unknown[0]}" in this agent.`);
  return { files: next, changed };
}

// Same feed as at the last build → nothing to build. Covers the agent and
// workflow, the set of files, their size and original, marks and decisions.
export function feedFingerprint(id, name, files) {
  const parts = files.map((file) => [file.path, file.size ?? null, file.seen ?? null, file.text ?? null, file.decision?.fix ?? null]);
  parts.sort((a, b) => (a[0] < b[0] ? -1 : 1));
  return createHash("sha1").update(JSON.stringify([id, name, parts])).digest("hex");
}

// Nothing left to do for this workflow: every file read, nothing to decide,
// and the last finished build took this very feed. No files = nothing to build.
export function isWorkflowBuilt(id, record, name) {
  const files = workflowFiles(record.files ?? [], name);
  if (!files.length) return true;
  const waiting = files.some((file) => needsReading(file, null));
  return !waiting && isClear(files) && record.workflows?.[name] === feedFingerprint(id, name, files);
}

// The agent may be created and talked to only when every workflow is built.
export const isBuilt = (id, record) => WORKFLOWS.every((name) => isWorkflowBuilt(id, record, name));
