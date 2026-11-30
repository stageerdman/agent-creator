// The usage records on disk: `<home>/usage.jsonl`, one JSON line per call,
// append-only so a crash mid-write costs at most that one line.

import { appendFile, mkdir, readFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { createLogger } from "../log/logger.mjs";

const log = createLogger("usage");

export function createUsageBook({ home }) {
  const file = join(home, "usage.jsonl");

  async function add(record) {
    await mkdir(dirname(file), { recursive: true });
    await appendFile(file, JSON.stringify(record) + "\n");
  }

  async function all() {
    const text = await readText(file);
    return text.split("\n").flatMap((line, index) => parseLine(line, index + 1, file));
  }

  return { add, all, file };
}

async function readText(file) {
  try {
    return await readFile(file, "utf8");
  } catch (error) {
    if (error.code === "ENOENT") return "";
    throw error;
  }
}

// A broken line (a torn write, a hand edit) is skipped, never fatal: the rest
// of the history still counts.
function parseLine(line, lineNumber, file) {
  if (!line.trim()) return [];
  try {
    return [JSON.parse(line)];
  } catch (error) {
    log.warn("all", "skipped a broken usage line", { file, lineNumber, error });
    return [];
  }
}
