// A zip archive's bytes → its entries by name, each read on demand. Just
// enough of the format for office files (.docx, .odt, .epub, .pages): the
// central directory, stored and deflated entries. No dependency: node's zlib
// inflates. Anything else (zip64, encryption, a cut-off file) is a BadZip.

import { inflateRawSync } from "node:zlib";

export class BadZip extends Error {
  constructor(message) {
    super(message);
    this.name = "BadZip";
  }
}

const END_OF_DIRECTORY = 0x06054b50;
const DIRECTORY_ENTRY = 0x02014b50;
const LOCAL_ENTRY = 0x04034b50;
const MAX_COMMENT = 0xffff;
const STORED = 0;
const DEFLATED = 8;

const isZip = (bytes) => bytes.length >= 4 && bytes.readUInt32LE(0) === LOCAL_ENTRY;

function endOfDirectory(bytes) {
  const lowest = Math.max(0, bytes.length - 22 - MAX_COMMENT);
  for (let at = bytes.length - 22; at >= lowest; at--) {
    if (bytes.readUInt32LE(at) === END_OF_DIRECTORY) return at;
  }
  throw new BadZip("no end of central directory");
}

function directoryEntry(bytes, at) {
  if (bytes.readUInt32LE(at) !== DIRECTORY_ENTRY) throw new BadZip(`bad directory entry at ${at}`);
  const nameLength = bytes.readUInt16LE(at + 28);
  const entry = {
    flags: bytes.readUInt16LE(at + 8),
    method: bytes.readUInt16LE(at + 10),
    size: bytes.readUInt32LE(at + 20),
    localAt: bytes.readUInt32LE(at + 42),
    name: bytes.toString("utf8", at + 46, at + 46 + nameLength),
  };
  const next = at + 46 + nameLength + bytes.readUInt16LE(at + 30) + bytes.readUInt16LE(at + 32);
  return { entry, next };
}

function entryBytes(bytes, { name, flags, method, size, localAt }) {
  if (flags & 1) throw new BadZip(`"${name}" is encrypted`);
  if (bytes.readUInt32LE(localAt) !== LOCAL_ENTRY) throw new BadZip(`bad local entry for "${name}"`);
  const start = localAt + 30 + bytes.readUInt16LE(localAt + 26) + bytes.readUInt16LE(localAt + 28);
  const data = bytes.subarray(start, start + size);
  if (method === STORED) return data;
  if (method === DEFLATED) return inflateRawSync(data);
  throw new BadZip(`"${name}" uses compression ${method}`);
}

// → Map<name, () => Buffer>; throws BadZip when it isn't a zip it can read.
export function readZip(bytes) {
  if (!isZip(bytes)) throw new BadZip("not a zip archive");
  try {
    const end = endOfDirectory(bytes);
    const count = bytes.readUInt16LE(end + 10);
    const entries = new Map();
    let at = bytes.readUInt32LE(end + 16);
    for (let index = 0; index < count; index++) {
      const { entry, next } = directoryEntry(bytes, at);
      entries.set(entry.name, () => entryBytes(bytes, entry));
      at = next;
    }
    return entries;
  } catch (error) {
    if (error instanceof BadZip) throw error;
    throw new BadZip(`cut off or damaged: ${error.message}`);
  }
}
