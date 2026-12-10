// The face photo's server check (Reports/character-photo-spec.md §7): a JPEG,
// at most 2 MB, exactly 512×512, kept without its hidden data. The page has
// already re-encoded it; this is the belt and braces for EXIF/GPS. No image
// library: a JPEG is a list of marked segments, so dropping the metadata ones
// (APP1–APP15, comments) is a copy, and the pixels stay byte for byte.

import { BadInput } from "../errors.mjs";

export const FACE_SIZE = 512;
export const MAX_FACE_BYTES = 2 * 1024 * 1024;

const SOI = 0xd8;
const SOS = 0xda;
const COM = 0xfe;
const isApp = (marker) => marker >= 0xe1 && marker <= 0xef; // APP0 (JFIF) stays
// Start-of-frame markers carry the size; C4 (DHT), C8 (JPG) and CC (DAC) don't.
const isFrame = (marker) => marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker);

// The segments before the image data: [{ marker, start, end }], then where
// the image data (SOS onward) starts. A cut or odd file → BadInput.
function segmentsOf(bytes) {
  if (bytes.length < 4 || bytes[0] !== 0xff || bytes[1] !== SOI) throw new BadInput("The photo must be a JPEG.");
  const segments = [];
  let at = 2;
  while (at + 4 <= bytes.length) {
    if (bytes[at] !== 0xff) break;
    const marker = bytes[at + 1];
    if (marker === 0xff) { at += 1; continue; } // fill byte
    if (marker === SOS) return { segments, dataStart: at };
    const end = at + 2 + bytes.readUInt16BE(at + 2);
    if (end > bytes.length) break;
    segments.push({ marker, start: at, end });
    at = end;
  }
  throw new BadInput("The photo is not a whole JPEG.");
}

// → { width, height } from the frame header.
export function jpegSize(bytes) {
  const frame = segmentsOf(bytes).segments.find(({ marker }) => isFrame(marker));
  if (!frame || frame.end - frame.start < 9) throw new BadInput("The photo is not a whole JPEG.");
  return { height: bytes.readUInt16BE(frame.start + 5), width: bytes.readUInt16BE(frame.start + 7) };
}

// The same JPEG without camera, location or comment data.
export function stripMetadata(bytes) {
  const { segments, dataStart } = segmentsOf(bytes);
  const kept = segments.filter(({ marker }) => !isApp(marker) && marker !== COM);
  return Buffer.concat([bytes.subarray(0, 2), ...kept.map(({ start, end }) => bytes.subarray(start, end)), bytes.subarray(dataStart)]);
}

// → the bytes to keep, or BadInput saying what is wrong.
export function checkedFace(bytes) {
  if (!Buffer.isBuffer(bytes) || !bytes.length) throw new BadInput("No photo was sent.");
  if (bytes.length > MAX_FACE_BYTES) throw new BadInput("The photo must be at most 2 MB.");
  const { width, height } = jpegSize(bytes);
  if (width !== FACE_SIZE || height !== FACE_SIZE) {
    throw new BadInput(`The photo must be exactly ${FACE_SIZE}×${FACE_SIZE}, not ${width}×${height}.`);
  }
  return stripMetadata(bytes);
}
