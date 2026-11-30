// The folder card's Browse Folder: the Finder folder dialog, opened by the
// local server (the app's window is a page served from here, so this works
// the same in the Mac app and in a browser). The hint is passed as an
// argument, never pasted into the script.
//
// POST /api/pick-folder { hint? } → { path } | { cancelled: true }.

import { execFile } from "node:child_process";
import { stat } from "node:fs/promises";
import { homedir } from "node:os";
import { join } from "node:path";
import { readJson, sendJson } from "../http.mjs";
import { createLogger } from "../../log/logger.mjs";

const log = createLogger("pickFolder");

const SCRIPT = [
  "on run argv",
  "activate",
  "POSIX path of (choose folder default location (POSIX file (item 1 of argv)))",
  "end run",
];

// osascript as a promise → { code, stdout, stderr }; never rejects.
function osascript(args) {
  return new Promise((resolve) => {
    execFile("/usr/bin/osascript", args, (error, stdout, stderr) =>
      resolve({ code: error ? (typeof error.code === "number" ? error.code : 1) : 0, stdout: String(stdout), stderr: String(stderr) }));
  });
}

async function isFolder(path) {
  try {
    return (await stat(path)).isDirectory();
  } catch {
    return false;
  }
}

// "~/x" → "/Users/me/x"; a hint that isn't a folder on disk starts in home.
export async function startFolder(hint, { home = homedir(), folder = isFolder } = {}) {
  if (typeof hint !== "string" || !hint.trim()) return home;
  const path = hint.trim() === "~" ? home : hint.trim().startsWith("~/") ? join(home, hint.trim().slice(2)) : hint.trim();
  return path.startsWith("/") && (await folder(path)) ? path : home;
}

// → { path } | { cancelled: true }; throws when the dialog itself fails.
export async function pickFolder(hint, { run = osascript, home, folder } = {}) {
  const start = await startFolder(hint, { home, folder });
  const { code, stdout, stderr } = await run([...SCRIPT.flatMap((line) => ["-e", line]), start]);
  if (code === 0) {
    const path = stdout.trim().replace(/(.)\/$/, "$1");
    if (path) return { path };
  }
  if (/-128/.test(stderr)) return { cancelled: true };
  throw new Error(`The folder dialog failed: ${stderr.trim() || `exit ${code}`}`);
}

export function pickFolderRoute(options = {}) {
  return {
    "POST /api/pick-folder": async (req, res, { traceId }) => {
      const { hint } = await readJson(req);
      const picked = await pickFolder(hint, options);
      log.info("pick", picked.cancelled ? "folder dialog cancelled" : "folder picked", { traceId });
      sendJson(res, 200, picked);
    },
  };
}
