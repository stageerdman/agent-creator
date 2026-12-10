import { test } from "node:test";
import assert from "node:assert/strict";
import { crc32 } from "node:zlib";
import { writeZip } from "./zipWrite.mjs";
import { BadZip, listZip } from "../sourceText/documents/zip.mjs";

test("what writeZip writes, listZip reads back: names, sizes, bytes", () => {
  const big = "chunk ".repeat(2000);
  const face = Buffer.from([0x89, 0x50, 0x4e, 0x47, 1, 2, 3]);
  const zip = writeZip([{ name: "agent.json", bytes: "{}" }, { name: "knowledge/chunks.jsonl", bytes: big }, { name: "face.png", bytes: face }, { name: "skills/café/SKILL.md", bytes: "# Café" }]);
  const entries = listZip(zip);
  assert.deepEqual(entries.map((e) => [e.name, e.size, e.isSymlink]), [
    ["agent.json", 2, false], ["knowledge/chunks.jsonl", big.length, false], ["face.png", 7, false], ["skills/café/SKILL.md", 7, false],
  ]);
  assert.equal(entries[1].read().toString(), big);
  assert.ok(zip.length < big.length, "repetitive text is deflated");
  assert.deepEqual(entries[2].read(), face);
});

test("each directory entry carries the real CRC-32 of its bytes", () => {
  const zip = writeZip([{ name: "a.md", bytes: "hello" }]);
  const directoryAt = zip.readUInt32LE(zip.length - 22 + 16);
  assert.equal(zip.readUInt32LE(directoryAt + 16), crc32(Buffer.from("hello")));
});

test("a symlink entry is reported as one", () => {
  const zip = writeZip([{ name: "link", bytes: "/etc/passwd" }]);
  const directoryAt = zip.readUInt32LE(zip.length - 22 + 16);
  zip.writeUInt32LE((0o120777 << 16) >>> 0, directoryAt + 38);
  assert.equal(listZip(zip)[0].isSymlink, true);
});

test("an entry inflating past its declared size is a BadZip", () => {
  const zip = writeZip([{ name: "bomb.txt", bytes: "a".repeat(10000) }]);
  const directoryAt = zip.readUInt32LE(zip.length - 22 + 16);
  zip.writeUInt32LE(10, directoryAt + 24);
  assert.throws(() => listZip(zip)[0].read(), BadZip);
});
