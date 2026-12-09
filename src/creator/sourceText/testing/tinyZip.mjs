// A small zip built by hand, for tests: { name: string | Buffer } → bytes.
// Entries are stored, except names listed in `deflate` (raw deflate, as
// office apps write them). CRCs are left 0: the reader doesn't check them.

import { deflateRawSync } from "node:zlib";

function localHeader(name, method, data, size) {
  const head = Buffer.alloc(30);
  head.writeUInt32LE(0x04034b50, 0);
  head.writeUInt16LE(20, 4);
  head.writeUInt16LE(method, 8);
  head.writeUInt32LE(data.length, 18);
  head.writeUInt32LE(size, 22);
  head.writeUInt16LE(name.length, 26);
  return Buffer.concat([head, name, data]);
}

function directoryHeader(name, method, data, size, localAt) {
  const head = Buffer.alloc(46);
  head.writeUInt32LE(0x02014b50, 0);
  head.writeUInt16LE(20, 4);
  head.writeUInt16LE(20, 6);
  head.writeUInt16LE(method, 10);
  head.writeUInt32LE(data.length, 20);
  head.writeUInt32LE(size, 24);
  head.writeUInt16LE(name.length, 28);
  head.writeUInt32LE(localAt, 42);
  return Buffer.concat([head, name]);
}

function endOfDirectory(count, size, at) {
  const end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0);
  end.writeUInt16LE(count, 8);
  end.writeUInt16LE(count, 10);
  end.writeUInt32LE(size, 12);
  end.writeUInt32LE(at, 16);
  return end;
}

export function tinyZip(files, { deflate = [] } = {}) {
  const locals = [];
  const directory = [];
  let at = 0;
  for (const [entryName, content] of Object.entries(files)) {
    const name = Buffer.from(entryName, "utf8");
    const plain = Buffer.isBuffer(content) ? content : Buffer.from(content, "utf8");
    const method = deflate.includes(entryName) ? 8 : 0;
    const data = method ? deflateRawSync(plain) : plain;
    const local = localHeader(name, method, data, plain.length);
    directory.push(directoryHeader(name, method, data, plain.length, at));
    locals.push(local);
    at += local.length;
  }
  const directoryBytes = Buffer.concat(directory);
  return Buffer.concat([...locals, directoryBytes, endOfDirectory(directory.length, directoryBytes.length, at)]);
}
