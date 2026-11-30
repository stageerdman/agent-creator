// The read step of a workflow: every file that still needs it gets its text
// copy. Text, PDF and the rest are read at once; audio and video go through
// the app's one transcriber lane, in order. Each mark is saved as its file
// finishes, so a quit loses only the file being read.

import { stat } from "node:fs/promises";
import { CantExtract } from "../errors.mjs";
import { isMedia } from "../intake/kinds.mjs";
import { etaSecOf, levelOf } from "../sourceText/marks.mjs";

// The original's size:mtime now, or null when there is none to look at.
export async function seenOnDisk(file) {
  if (!file.source) return null;
  try {
    const { size, mtimeMs } = await stat(file.source);
    return `${size}:${Math.round(mtimeMs)}`;
  } catch {
    return null; // moved or no access: judged by its mark alone
  }
}

const doneEvent = (path, mark) => ({ path, step: "done", level: levelOf(mark), ...(mark && mark !== "ok" ? { reason: mark } : {}) });

// `lane`: sourceText/lane.mjs; `transcriber`: sourceText/transcribe.mjs.
export function createReader({ memory, transcriber, lane }) {
  async function readText(id, file, { seen, send, traceId }) {
    send("file", { path: file.path, step: "reading" });
    const mark = await memory.copyOriginal(id, file, { seen, traceId });
    send("file", doneEvent(file.path, mark ?? file.text));
  }

  // → { text?, mark } from the transcriber; only CantExtract becomes a mark.
  async function transcribe(file, { durationSec, signal, traceId }) {
    try {
      const { text, verdict } = await transcriber.transcribe(file.source, { name: file.name, durationSec, signal, traceId });
      return { text, mark: verdict };
    } catch (error) {
      if (!(error instanceof CantExtract)) throw error;
      return { mark: error.reason };
    }
  }

  function inLane(label, file, options) {
    const busy = lane.busyWith();
    if (busy) options.send("file", { path: file.path, step: "waiting", ...(busy !== label ? { behind: busy } : {}) });
    return lane.run(label, () => {
      options.signal?.throwIfAborted();
      options.send("file", { path: file.path, step: "transcribing", etaSec: etaSecOf(options.durationSec) });
      return transcribe(file, options);
    });
  }

  // A first timeout sends the file to the back of the queue; once the
  // transcriber is found missing, the rest are marked without trying.
  async function readMedia(id, label, files, { seens, durations, send: sendEvent, signal, traceId }) {
    const queue = [...files];
    const retried = new Set();
    let missing = false;
    while (queue.length) {
      const file = queue.shift();
      const options = { durationSec: durations.get(file.path), signal, traceId, send: sendEvent };
      const outcome = missing ? { mark: "no-transcriber" } : await inLane(label, file, options);
      if (outcome.mark === "transcribe-timeout" && !retried.has(file.path)) {
        retried.add(file.path);
        queue.push(file);
        sendEvent("file", { path: file.path, step: "waiting" });
        continue;
      }
      missing ||= outcome.mark === "no-transcriber";
      await memory.saveOutcome(id, file.path, { ...outcome, seen: seens.get(file.path) });
      sendEvent("file", doneEvent(file.path, outcome.mark));
    }
  }

  return {
    // `files`: those that need reading. A file with no original keeps its mark.
    async readAll(id, label, files, { seens, durations, send, signal, traceId }) {
      const readable = files.filter((file) => file.source);
      for (const file of files.filter((file) => !file.source)) send("file", doneEvent(file.path, file.text));
      for (const file of readable.filter((file) => !isMedia(file.path))) {
        signal?.throwIfAborted();
        await readText(id, file, { seen: seens.get(file.path), send, traceId });
      }
      await readMedia(id, label, readable.filter((file) => isMedia(file.path)), { seens, durations, send, signal, traceId });
    },
  };
}
