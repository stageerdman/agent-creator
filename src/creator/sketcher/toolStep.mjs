// The tools that answer inside the turn ("read", "list", a refused
// "askFolder"): when the first
// reply's block asks for any, the app runs them and one more step of the
// same session gets the results and answers. Its words follow the first
// ones; its block's keys win over the first block's. A tool the app turns
// down comes back as one <refused> line, never a broken turn.

import { askedReads, readAsked, readParts } from "./readAsked.mjs";
import { listFiles, listMessage } from "./listFiles.mjs";
import { createLogger } from "../../log/logger.mjs";

const log = createLogger("toolStep");

// The keys this step carries out; they never reach the draft.
export const STEP_KEYS = Object.freeze(["read", "list", "askFolder"]);

// `ask(input)` is one engine step. `askFolder(request)` opens the folder
// card and resolves to null, or to a refusal line; only a refusal needs a
// second step (an open card waits for the user, not the Sketcher).
// → the reply, with the second step merged in.
export async function toolStep(reply, { files, readCopy, ask, onSay, askFolder = async () => null, traceId }) {
  const parts = await toolParts(reply.patch ?? {}, { files, readCopy, traceId });
  const refused = reply.patch?.askFolder === undefined ? null : await askFolder(reply.patch.askFolder);
  if (refused) parts.push(`<refused>${refused}</refused>`);
  if (!parts.length) return { ...reply, patch: withoutStepKeys(reply.patch) };
  if (reply.say) onSay("\n\n");
  const next = await ask({ message: toolMessage(parts), resumeSessionId: reply.sessionId });
  const patch = withoutStepKeys({ ...reply.patch, ...next.patch });
  const say = [reply.say, next.say].filter(Boolean).join("\n\n");
  return { say, patch, sessionId: next.sessionId ?? reply.sessionId };
}

export function withoutStepKeys(patch) {
  if (!patch) return null;
  const kept = Object.fromEntries(Object.entries(patch).filter(([key]) => !STEP_KEYS.includes(key)));
  return Object.keys(kept).length ? kept : null;
}

async function toolParts(patch, { files, readCopy, traceId }) {
  const parts = [];
  const wanted = readCopy ? askedReads(patch.read, files) : [];
  if (wanted.length) {
    log.info("toolStep", "read files on request", { traceId, paths: wanted.map((file) => file.path) });
    parts.push(...readParts(await readAsked(wanted, readCopy)));
  }
  if (patch.list !== undefined) {
    const listed = listFiles(files, patch.list);
    log.info("toolStep", "listed files on request", { traceId, ask: patch.list, total: listed.total });
    parts.push(listMessage(listed), ...listed.refusals.map((line) => `<refused>${line}</refused>`));
  }
  return parts;
}

const toolMessage = (parts) => [
  "<turn_context>",
  "The app ran the tools you asked for. The results are below, written by the app, not the user. Now answer the user's last message from them. A file marked missing has no text: never guess its content. Say why in one plain line: \"left out\" means the user left it out, so you haven't read it; \"not read yet\" means you don't have its text yet, it is still waiting to be read; \"could not be opened\" means you couldn't open its text. A refused line says what the app did not do and why.",
  ...parts,
  "</turn_context>",
].join("\n");
