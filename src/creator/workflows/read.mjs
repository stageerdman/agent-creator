// The read step of a workflow: every file that still needs it gets its text
// copy. Text, PDF and the rest are read at once; audio and video go through
// the app's one transcriber lane, in order. Each mark is saved as its file
// finishes, so a quit loses only the file being read.

import { stat } from "node:fs/promises";
import { isMedia } from "../intake/kinds.mjs";
import { etaSecOf, levelOf, whyOf } from "../sourceText/marks.mjs";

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

// Paths of files whose original changed on disk since it was last read
// (the same rule as gate.needsReading), so a reopened page doesn't say built.
export async function changedOriginals(files, seenOf = seenOnDisk) {
  const changed = [];
  for (const file of files) {
    const now = file.seen ? await seenOf(file) : null;
    if (now && file.seen !== now) changed.push(file.path);
  }
  return changed;
}

// Every file event names its file, so the screen needs no lookup (F8 note 14).
const fileEvent = (file, fields) => ({ path: file.path, name: file.name, ...fields });
// `firstTrackOf`: a file with several sound tracks that couldn't be mixed (G20).
const doneEvent = (file, mark, firstTrackOf) =>
  fileEvent(file, { step: "done", level: levelOf(mark), ...(mark && mark !== "ok" ? { reason: mark, why: whyOf(mark, file.path) } : {}),
    ...(firstTrackOf && { firstTrackOf }) });

// `lane`: sourceText/lane.mjs; `transcriber`: sourceText/transcribe.mjs.
export function createReader({ memory, transcriber, lane }) {
  async function readText(id, file, { seen, send, traceId }) {
    send("file", fileEvent(file, { step: "reading" }));
    const mark = await memory.copyOriginal(id, file, { seen, traceId });
    send("file", doneEvent(file, mark ?? file.text));
  }

  // One lane turn for the whole batch, so the speech model loads once (G15).
  // → the transcriber's outcomes, in order (undefined = never tried).
  function transcribeBatch(label, batch, { durations, send, signal, traceId, onDone }) {
    const busy = lane.busyWith();
    if (busy) for (const file of batch) send("file", fileEvent(file, { step: "waiting", ...(busy !== label ? { behind: busy } : {}) }));
    return lane.run(label, () => {
      signal?.throwIfAborted();
      // A first read downloads the speech model; until the first percent the
      // file says so (W2).
      let getting = transcriber.modelReady?.() === false;
      // Sent as the batch reaches the file, before the model warms up (note 16); then each new percent (note 15).
      const transcribing = (index, progress) => {
        const file = batch[index];
        if (progress > 0) getting = false;
        send("file", fileEvent(file, { step: "transcribing", etaSec: etaSecOf(durations.get(file.path)), progress, ...(getting ? { model: "getting" } : {}) }));
      };
      const items = batch.map((file) => ({ path: file.source, name: file.name, durationSec: durations.get(file.path) }));
      return transcriber.transcribeAll(items, { signal, traceId, onStart: (index) => transcribing(index, 0), onProgress: transcribing, onDone });
    });
  }

  const markOf = (outcome) =>
    ({ text: outcome.text, mark: outcome.verdict ?? outcome.reason, ...(outcome.firstTrackOf && { firstTrackOf: outcome.firstTrackOf }) });

  // A first timeout sends the file to the back of the queue, behind the files
  // the hang kept from being tried; once the transcriber is found missing,
  // the rest are marked without trying.
  async function readMedia(id, label, files, { seens, durations, send, signal, traceId }) {
    let queue = [...files];
    const retried = new Set();
    let missing = false;
    const finish = async (file, outcome) => {
      missing ||= outcome.mark === "no-transcriber";
      await memory.saveOutcome(id, file.path, { ...outcome, seen: seens.get(file.path) });
      send("file", doneEvent(file, outcome.mark, outcome.firstTrackOf));
    };
    while (queue.length) {
      const batch = queue;
      if (missing) {
        for (const file of batch) await finish(file, { mark: "no-transcriber" });
        return;
      }
      const again = [];
      let saving = Promise.resolve();
      const onDone = (index, result) => {
        const file = batch[index];
        const outcome = markOf(result);
        if (outcome.mark === "transcribe-timeout" && !retried.has(file.path)) {
          retried.add(file.path);
          again.push(file);
          send("file", fileEvent(file, { step: "waiting" }));
          return;
        }
        saving = saving.then(() => finish(file, outcome));
      };
      let outcomes;
      try {
        outcomes = await transcribeBatch(label, batch, { durations, send, signal, traceId, onDone });
      } finally {
        await saving; // files done before a stop keep their text
      }
      queue = [...batch.filter((_file, index) => outcomes[index] === undefined), ...again];
    }
  }

  return {
    // `files`: those that need reading. A file with no original keeps its mark.
    async readAll(id, label, files, { seens, durations, send, signal, traceId }) {
      const readable = files.filter((file) => file.source);
      for (const file of files.filter((file) => !file.source)) send("file", doneEvent(file, file.text));
      for (const file of readable.filter((file) => !isMedia(file.path))) {
        signal?.throwIfAborted();
        await readText(id, file, { seen: seens.get(file.path), send, traceId });
      }
      await readMedia(id, label, readable.filter((file) => isMedia(file.path)), { seens, durations, send, signal, traceId });
    },
  };
}
