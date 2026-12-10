import { test } from "node:test";
import assert from "node:assert/strict";
import { checkedFace, jpegSize, MAX_FACE_BYTES, stripMetadata } from "./jpeg.mjs";
import { EXIF_TEXT, fakeJpeg } from "./fakeJpeg.mjs";

const badInput = { kind: "bad-input" };

test("jpegSize reads width and height from the frame header", () => {
  assert.deepEqual(jpegSize(fakeJpeg({ width: 640, height: 480 })), { width: 640, height: 480 });
});

test("stripMetadata drops EXIF and comments and keeps JFIF, frame and image data", () => {
  const original = fakeJpeg();
  const clean = stripMetadata(original);
  assert.ok(original.includes(EXIF_TEXT));
  assert.ok(!clean.includes(EXIF_TEXT));
  assert.ok(!clean.includes("taken by a phone"));
  assert.ok(clean.includes("JFIF"));
  assert.deepEqual(clean, fakeJpeg({ exif: false }));
});

test("a photo without metadata comes back byte for byte", () => {
  const plain = fakeJpeg({ exif: false });
  assert.deepEqual(checkedFace(plain), plain);
});

test("checkedFace refuses what isn't a whole 512×512 JPEG of at most 2 MB", () => {
  assert.throws(() => checkedFace(Buffer.from("not a picture at all")), badInput);
  assert.throws(() => checkedFace(Buffer.alloc(0)), badInput);
  assert.throws(() => checkedFace(fakeJpeg().subarray(0, 30)), badInput);
  assert.throws(() => checkedFace(fakeJpeg({ width: 513 })), /exactly 512×512, not 513×512/);
  assert.throws(() => checkedFace(fakeJpeg({ pad: MAX_FACE_BYTES })), /at most 2 MB/);
});
