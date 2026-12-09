import { test } from "node:test";
import assert from "node:assert/strict";
import { execFile } from "node:child_process";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { promisify } from "node:util";
import { resolveBinary } from "../../engine/resolveBinary.mjs";
import { createSoundPreparer, trackCountOf } from "./soundTracks.mjs";

const run = promisify(execFile);

// A fake exec: ffprobe prints `tracks` lines; ffmpeg succeeds unless `mixFails`.
const fakeExec = ({ tracks, mixFails = false, probeFails = false }) => async (command) => {
  if (command === "ffprobe") {
    if (probeFails) throw new Error("no such file");
    return { stdout: Array.from({ length: tracks }, (_, index) => `${index + 1}\n`).join("") };
  }
  if (mixFails) throw new Error("Invalid argument");
  return { stdout: "" };
};
const preparerWith = (options) => createSoundPreparer({ ffprobe: "ffprobe", ffmpeg: "ffmpeg", exec: fakeExec(options) });

test("trackCountOf counts ffprobe's non-empty lines", () => {
  assert.equal(trackCountOf("1\n2\n"), 2);
  assert.equal(trackCountOf(""), 0);
});

test("one track, none, or a probe error: the file is read as it is", async () => {
  assert.deepEqual(await preparerWith({ tracks: 1 })("/x/a.mp4", "/t/mix.wav"), { path: "/x/a.mp4" });
  assert.deepEqual(await preparerWith({ tracks: 0 })("/x/a.mp4", "/t/mix.wav"), { path: "/x/a.mp4" });
  assert.deepEqual(await preparerWith({ probeFails: true })("/x/a.mp4", "/t/mix.wav"), { path: "/x/a.mp4" });
});

test("several tracks are mixed into the out file; a failed mix reads the first track and says how many there were", async () => {
  assert.deepEqual(await preparerWith({ tracks: 2 })("/x/a.mp4", "/t/mix.wav"), { path: "/t/mix.wav" });
  assert.deepEqual(await preparerWith({ tracks: 3, mixFails: true })("/x/a.mp4", "/t/mix.wav"), { path: "/x/a.mp4", firstTrackOf: 3 });
});

const ffmpeg = resolveBinary("ffmpeg");
const hasFfmpeg = await run(ffmpeg, ["-version"]).then(() => true, () => false);

test("live: a two-track file is mixed into one track", { skip: !hasFfmpeg && "no ffmpeg" }, async () => {
  const dir = await mkdtemp(join(tmpdir(), "sound-tracks-"));
  try {
    const source = join(dir, "two.mka");
    await run(ffmpeg, ["-y", "-v", "error", "-f", "lavfi", "-i", "sine=frequency=440:duration=1", "-f", "lavfi", "-i", "sine=frequency=660:duration=1",
      "-map", "0:a", "-map", "1:a", source]);
    const prepared = await createSoundPreparer()(source, join(dir, "mix.wav"));
    assert.deepEqual(prepared, { path: join(dir, "mix.wav") });
    const { stdout } = await run(resolveBinary("ffprobe"), ["-v", "error", "-select_streams", "a", "-show_entries", "stream=index", "-of", "csv=p=0", prepared.path]);
    assert.equal(trackCountOf(stdout), 1);
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});
