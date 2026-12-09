// What only the Mac app does, opened by the local server (the app's window is
// a page served from here). Inside the app (`inApp`, set by the shell's
// launch) the server asks macOS; in a plain browser the page does it itself.
// Text and paths are passed as arguments, never pasted into the script.
//
// GET /api/app → { app: true | false }
// G2. POST /api/pick-files → { files: [{ path, name, size }] } | { cancelled: true } | { app: false }
//     The Mac file picker gives real paths, so a picked file follows the same path as a drop.
// G3. POST /api/notify { text } → { shown: true } | { shown: false }
//     One silent macOS notification; the page only calls it while it is away.

import { execFile } from "node:child_process";
import { stat } from "node:fs/promises";
import { basename } from "node:path";
import { BadRequest, readJson, sendJson } from "../http.mjs";
import { createLogger } from "../../log/logger.mjs";

const log = createLogger("macShell");

const PICK = [
  "on run argv",
  "activate",
  "set out to \"\"",
  "repeat with f in (choose file with multiple selections allowed)",
  "set out to out & POSIX path of f & linefeed",
  "end repeat",
  "out",
  "end run",
];
// F5 (B13): the /new circle's dialog takes files and folders both (NSOpenPanel
// through JavaScript for Automation). Prints one path a line; Cancel prints nothing.
const PICK_BOTH = [
  "ObjC.import('AppKit');",
  "Application.currentApplication().activate();",
  "const panel = $.NSOpenPanel.openPanel;",
  "panel.canChooseFiles = true; panel.canChooseDirectories = true; panel.allowsMultipleSelection = true;",
  "const out = [];",
  "if (panel.runModal == $.NSModalResponseOK) { const urls = panel.URLs; for (let i = 0; i < urls.count; i++) out.push(urls.objectAtIndex(i).path.js); }",
  "out.join('\\n');",
];
// No `sound name`: the notification is silent.
const NOTIFY = ["on run argv", "display notification (item 1 of argv) with title \"Agent Creator\"", "end run"];

function osascript(args) {
  return new Promise((resolve) => {
    execFile("/usr/bin/osascript", args, (error, stdout, stderr) =>
      resolve({ code: error ? (typeof error.code === "number" ? error.code : 1) : 0, stdout: String(stdout), stderr: String(stderr) }));
  });
}
const script = (lines) => lines.flatMap((line) => ["-e", line]);
const sizeOf = async (path) => { try { return (await stat(path)).size; } catch { return null; } };

// → { files } | { cancelled: true }; throws when the dialog itself fails.
// folders: files and folders both (the page scans what was picked); if that dialog
// can't open, the files-only one opens instead (a folder can still be dropped).
export async function pickFiles({ run = osascript, size = sizeOf, folders = false } = {}) {
  if (folders) {
    const both = await run(["-l", "JavaScript", ...script(PICK_BOTH)]);
    if (both.code === 0) {
      const paths = both.stdout.split("\n").map((p) => p.trim()).filter(Boolean);
      if (!paths.length) return { cancelled: true };
      return { files: await Promise.all(paths.map(async (path) => ({ path, name: basename(path), size: await size(path) }))) };
    }
    log.warn("pick", "files-and-folders dialog failed; files only", { error: both.stderr.trim() });
  }
  const { code, stdout, stderr } = await run(script(PICK));
  if (code === 0) {
    const paths = stdout.split("\n").map((p) => p.trim()).filter(Boolean);
    if (paths.length) return { files: await Promise.all(paths.map(async (path) => ({ path, name: basename(path), size: await size(path) }))) };
  }
  if (/-128/.test(stderr)) return { cancelled: true };
  throw new Error(`The file dialog failed: ${stderr.trim() || `exit ${code}`}`);
}

export async function notify(text, { run = osascript } = {}) {
  const { code, stderr } = await run([...script(NOTIFY), text]);
  if (code !== 0) log.warn("notify", "notification not shown", { error: stderr.trim() });
  return code === 0;
}

export function macShellRoutes({ inApp = false, run, size } = {}) {
  return {
    // The page asks once, on open, so Add's click can still open a browser's own picker.
    "GET /api/app": async (_req, res) => sendJson(res, 200, { app: inApp }),
    "POST /api/pick-files": async (req, res, { traceId }) => {
      if (!inApp) return sendJson(res, 200, { app: false });
      const { folders } = await readJson(req);
      const picked = await pickFiles({ run, size, folders: folders === true });
      log.info("pick", picked.cancelled ? "file dialog cancelled" : "files picked", { traceId, count: picked.files?.length ?? 0 });
      sendJson(res, 200, picked);
    },
    "POST /api/notify": async (req, res) => {
      const { text } = await readJson(req);
      if (typeof text !== "string" || !text.trim() || text.length > 200) throw new BadRequest("text: 1–200 characters.");
      sendJson(res, 200, { shown: inApp ? await notify(text.trim(), { run }) : false });
    },
  };
}
