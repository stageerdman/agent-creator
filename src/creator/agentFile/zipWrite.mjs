// Entries → the bytes of one standard zip (the reader is
// sourceText/documents/zip.mjs). Deflated when that is smaller, else stored;
// real CRC-32s, UTF-8 names, plain Unix files (0644), so Finder, `unzip` and
// any language's zip library open it. No zip64: an agent file stays far
// below 4 GB.

import { crc32, deflateRawSync } from "node:zlib";

const LOCAL_ENTRY = 0x04034b50;
const DIRECTORY_ENTRY = 0x02014b50;
const END_OF_DIRECTORY = 0x06054b50;
const VERSION = 20;
const MADE_ON_UNIX = (3 << 8) | VERSION;
const UTF8_NAMES = 1 << 11;
const STORED = 0;
const DEFLATED = 8;
const PLAIN_FILE = (0o100644 << 16) >>> 0;

// MS-DOS date and time, the only stamp every zip reader knows.
function dosStamp(date) {
  const time = (date.getHours() << 11) | (date.getMinutes() << 5) | (date.getSeconds() >> 1);
  const day = ((Math.max(date.getFullYear(), 1980) - 1980) << 9) | ((date.getMonth() + 1) << 5) | date.getDate();
  return { time, day };
}

function packed(bytes) {
  const deflated = deflateRawSync(bytes);
  return deflated.length < bytes.length ? { method: DEFLATED, data: deflated } : { method: STORED, data: bytes };
}

// The fields a local header and its directory entry share, from "version needed" on.
function sharedFields({ method, data, crc, size, name }, stamp) {
  const head = Buffer.alloc(26);
  head.writeUInt16LE(VERSION, 0);
  head.writeUInt16LE(UTF8_NAMES, 2);
  head.writeUInt16LE(method, 4);
  head.writeUInt16LE(stamp.time, 6);
  head.writeUInt16LE(stamp.day, 8);
  head.writeUInt32LE(crc, 10);
  head.writeUInt32LE(data.length, 14);
  head.writeUInt32LE(size, 18);
  head.writeUInt16LE(name.length, 22);
  return head; // extra-field length (24) stays 0
}

function localHeader(entry, stamp) {
  const signature = Buffer.alloc(4);
  signature.writeUInt32LE(LOCAL_ENTRY, 0);
  return Buffer.concat([signature, sharedFields(entry, stamp), entry.name, entry.data]);
}

function directoryHeader(entry, stamp, localAt) {
  const head = Buffer.alloc(6);
  head.writeUInt32LE(DIRECTORY_ENTRY, 0);
  head.writeUInt16LE(MADE_ON_UNIX, 4);
  const tail = Buffer.alloc(14); // comment length, disk, internal attributes: 0
  tail.writeUInt32LE(PLAIN_FILE, 6);
  tail.writeUInt32LE(localAt, 10);
  return Buffer.concat([head, sharedFields(entry, stamp), tail, entry.name]);
}

function endOfDirectory(count, size, at) {
  const end = Buffer.alloc(22);
  end.writeUInt32LE(END_OF_DIRECTORY, 0);
  end.writeUInt16LE(count, 8);
  end.writeUInt16LE(count, 10);
  end.writeUInt32LE(size, 12);
  end.writeUInt32LE(at, 16);
  return end;
}

// [{ name, bytes: Buffer | string }] → Buffer. `date` stamps every entry.
export function writeZip(files, { date = new Date() } = {}) {
  const stamp = dosStamp(date);
  const locals = [];
  const directory = [];
  let at = 0;
  for (const file of files) {
    const bytes = Buffer.isBuffer(file.bytes) ? file.bytes : Buffer.from(file.bytes, "utf8");
    const entry = { ...packed(bytes), crc: crc32(bytes), size: bytes.length, name: Buffer.from(file.name, "utf8") };
    const local = localHeader(entry, stamp);
    directory.push(directoryHeader(entry, stamp, at));
    locals.push(local);
    at += local.length;
  }
  const directoryBytes = Buffer.concat(directory);
  return Buffer.concat([...locals, directoryBytes, endOfDirectory(directory.length, directoryBytes.length, at)]);
}
