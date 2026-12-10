// A tiny hand-built JPEG for tests: the segment layout of a real one (JFIF,
// optional EXIF and comment, a frame header, image data), not a viewable picture.

const segment = (marker, body) => {
  const head = Buffer.alloc(4);
  head.writeUInt8(0xff, 0);
  head.writeUInt8(marker, 1);
  head.writeUInt16BE(body.length + 2, 2);
  return Buffer.concat([head, body]);
};

function frame(width, height) {
  const body = Buffer.alloc(15);
  body.writeUInt8(8, 0); // precision
  body.writeUInt16BE(height, 1);
  body.writeUInt16BE(width, 3);
  body.writeUInt8(3, 5); // components; their tables are left zero
  return body;
}

export const EXIF_TEXT = "Exif GPS 52.37N 4.89E";

export function fakeJpeg({ width = 512, height = 512, exif = true, pad = 0 } = {}) {
  return Buffer.concat([
    Buffer.from([0xff, 0xd8]),
    segment(0xe0, Buffer.from("JFIF\0\x01\x01\0\0\x01\0\x01\0\0", "latin1")),
    ...(exif ? [segment(0xe1, Buffer.from(EXIF_TEXT)), segment(0xfe, Buffer.from("taken by a phone"))] : []),
    segment(0xc0, frame(width, height)),
    segment(0xda, Buffer.from([1, 1, 0, 0, 0x3f, 0])),
    Buffer.alloc(pad, 0x55),
    Buffer.from([0x12, 0x34, 0xff, 0x00, 0x56, 0xff, 0xd9]),
  ]);
}
