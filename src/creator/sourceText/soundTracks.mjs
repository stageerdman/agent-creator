// A file with several sound tracks → one mixed track, so the transcript
// hears every speaker (G20). Parakeet only reads the first track. When the
// mix fails the first track is still read, and the outcome says so; that
// never blocks the gate.

import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { createLogger } from "../../log/logger.mjs";
import { resolveBinary } from "../../engine/resolveBinary.mjs";

const log = createLogger("soundTracks");
const MIX_TIMEOUT_MS = 10 * 60_000;

// ffprobe prints one line per sound track; any error counts as none.
export function trackCountOf(stdout) {
  return String(stdout).split("\n").filter((line) => line.trim()).length;
}

export function createSoundPreparer({ ffprobe = resolveBinary("ffprobe"), ffmpeg = resolveBinary("ffmpeg"), exec = promisify(execFile) } = {}) {
  async function countTracks(path) {
    try {
      const { stdout } = await exec(ffprobe, ["-v", "error", "-select_streams", "a", "-show_entries", "stream=index", "-of", "csv=p=0", path], { timeout: 30_000 });
      return trackCountOf(stdout);
    } catch {
      return 0;
    }
  }

  // → { path } to read: the file itself with one track or fewer, `outPath`
  // once mixed, or the file itself plus `firstTrackOf: n` when mixing failed.
  return async function prepareSound(path, outPath, { traceId } = {}) {
    const tracks = await countTracks(path);
    if (tracks < 2) return { path };
    const args = ["-y", "-v", "error", "-i", path, "-filter_complex", `amix=inputs=${tracks}:duration=longest`, "-ac", "1", "-ar", "16000", outPath];
    try {
      await exec(ffmpeg, args, { timeout: MIX_TIMEOUT_MS });
      return { path: outPath };
    } catch (error) {
      log.warn("prepareSound", "mix failed, reading the first track", { path, tracks, error: error.message, traceId });
      return { path, firstTrackOf: tracks };
    }
  };
}
