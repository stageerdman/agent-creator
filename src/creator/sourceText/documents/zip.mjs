// A zip archive's bytes → its entries by name, each read on demand. Just
// enough of the format for office files (.docx, .odt, .epub, .pages) and
// agent files (agentFile/): the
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

// Unix file type in the high half of the external attributes (made on Unix).
const FILE_TYPE = 0xf000;
const SYMLINK = 0xa000;

function directoryEntry(bytes, at) {
  if (bytes.readUInt32LE(at) !== DIRECTORY_ENTRY) throw new BadZip(`bad directory entry at ${at}`);
  const nameLength = bytes.readUInt16LE(at + 28);
  const entry = {
    flags: bytes.readUInt16LE(at + 8),
    method: bytes.readUInt16LE(at + 10),
    packed: bytes.readUInt32LE(at + 20),
    size: bytes.readUInt32LE(at + 24),
    isSymlink: ((bytes.readUInt32LE(at + 38) >>> 16) & FILE_TYPE) === SYMLINK,
    localAt: bytes.readUInt32LE(at + 42),
    name: bytes.toString("utf8", at + 46, at + 46 + nameLength),
  };
  const next = at + 46 + nameLength + bytes.readUInt16LE(at + 30) + bytes.readUInt16LE(at + 32);
  return { entry, next };
}

// Inflating never goes past the size the directory declared: a zip bomb
// stops at its claim instead of filling memory.
function entryBytes(bytes, { name, flags, method, packed, size, localAt }) {
  if (flags & 1) throw new BadZip(`"${name}" is encrypted`);
  if (bytes.readUInt32LE(localAt) !== LOCAL_ENTRY) throw new BadZip(`bad local entry for "${name}"`);
  const start = localAt + 30 + bytes.readUInt16LE(localAt + 26) + bytes.readUInt16LE(localAt + 28);
  const data = bytes.subarray(start, start + packed);
  if (method === STORED) return data;
  if (method !== DEFLATED) throw new BadZip(`"${name}" uses compression ${method}`);
  try {
    return inflateRawSync(data, { maxOutputLength: Math.max(size, 1) });
  } catch (error) {
    throw new BadZip(`"${name}" doesn't inflate to its declared size: ${error.message}`);
  }
}

// → [{ name, size, isSymlink, read: () => Buffer }] in archive order; `size`
// is the declared unpacked size. Throws BadZip when it isn't a zip it can read.
export function listZip(bytes) {
  if (!isZip(bytes)) throw new BadZip("not a zip archive");
  try {
    const end = endOfDirectory(bytes);
    const count = bytes.readUInt16LE(end + 10);
    const entries = [];
    let at = bytes.readUInt32LE(end + 16);
    for (let index = 0; index < count; index++) {
      const { entry, next } = directoryEntry(bytes, at);
      entries.push({ name: entry.name, size: entry.size, isSymlink: entry.isSymlink, read: () => entryBytes(bytes, entry) });
      at = next;
    }
    return entries;
  } catch (error) {
    if (error instanceof BadZip) throw error;
    throw new BadZip(`cut off or damaged: ${error.message}`);
  }
}

// → Map<name, () => Buffer>.
export const readZip = (bytes) => new Map(listZip(bytes).map((entry) => [entry.name, entry.read]));
