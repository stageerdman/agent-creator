// For tests: gives a one-file fake transcriber the batch call the reader
// uses, with the real one's rules — a hang or a missing transcriber ends the
// batch and leaves the rest untried (undefined).

import { CantExtract } from "../../errors.mjs";

const ENDS_BATCH = new Set(["transcribe-timeout", "no-transcriber"]);

// `fake`: { transcribe(path, { name, durationSec, signal, traceId, onProgress }), probeDuration }.
export function perFile(fake) {
  async function outcomeOf(item, index, { signal, traceId, onProgress }) {
    try {
      return await fake.transcribe(item.path, { name: item.name, durationSec: item.durationSec, signal, traceId, onProgress: (fraction) => onProgress(index, fraction) });
    } catch (error) {
      if (!(error instanceof CantExtract)) throw error;
      return { reason: error.reason };
    }
  }

  async function transcribeAll(items, { signal, traceId, onStart = () => {}, onProgress = () => {}, onDone = () => {} } = {}) {
    const outcomes = new Array(items.length);
    for (const [index, item] of items.entries()) {
      onStart(index);
      outcomes[index] = await outcomeOf(item, index, { signal, traceId, onProgress });
      onDone(index, outcomes[index]);
      if (ENDS_BATCH.has(outcomes[index].reason)) break;
    }
    return outcomes;
  }

  return { ...fake, transcribeAll };
}
