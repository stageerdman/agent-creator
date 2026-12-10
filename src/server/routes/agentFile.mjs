// The agent file (P6): one agent out as a `.agent` zip, one zip in as a new agent.

import { execFile } from "node:child_process";
import { writeFile } from "node:fs/promises";
import { basename } from "node:path";
import { MAX_TOTAL_BYTES } from "../../creator/agentFile/safePaths.mjs";
import { readBytes, sendJson } from "../http.mjs";

// The Mac Save dialog (in Downloads, the file's name filled in). Prints the chosen path; Cancel exits -128.
const SAVE = [
  "on run argv",
  "activate",
  "POSIX path of (choose file name with prompt \"Export agent\" default name (item 1 of argv) default location (path to downloads folder))",
  "end run",
];

function osascript(args) {
  return new Promise((resolve) => {
    execFile("/usr/bin/osascript", args, (error, stdout, stderr) =>
      resolve({ code: error ? (typeof error.code === "number" ? error.code : 1) : 0, stdout: String(stdout), stderr: String(stderr) }));
  });
}

// → the chosen path, or null when cancelled; throws when the dialog itself fails.
export async function askSavePath(fileName, { run = osascript } = {}) {
  const { code, stdout, stderr } = await run([...SAVE.flatMap((line) => ["-e", line]), fileName]);
  if (code === 0 && stdout.trim()) return stdout.trim();
  if (/-128/.test(stderr)) return null;
  throw new Error(`The save dialog failed: ${stderr.trim() || `exit ${code}`}`);
}

// shell: { inApp, run } as for macShell.mjs; `save` writes the file (tests pass their own).
export function agentFileRoutes(agents, { inApp = false, run, save = writeFile } = {}) {
  return {
    // → the zip, downloaded as "<name>.agent".
    "GET /api/agents/:id/export": async (_req, res, { params, traceId }) => {
      const { fileName, bytes } = await agents.exportAgent(params.id, { traceId });
      res.writeHead(200, {
        "content-type": "application/zip",
        "content-length": bytes.length,
        "content-disposition": `attachment; filename="${fileName}"`,
      });
      res.end(bytes);
    },

    // In the Mac app the page can't download: the server asks where with the Save dialog and writes it.
    // → { name, size } | { cancelled: true } | { app: false } (the page downloads GET …/export itself).
    "POST /api/agents/:id/export-save": async (_req, res, { params, traceId }) => {
      if (!inApp) return sendJson(res, 200, { app: false });
      const { fileName, bytes } = await agents.exportAgent(params.id, { traceId });
      const path = await askSavePath(fileName, { run });
      if (!path) return sendJson(res, 200, { cancelled: true });
      await save(path, bytes);
      sendJson(res, 200, { name: basename(path), size: bytes.length });
    },

    // Body: the file's raw bytes. Nothing is written. → 200 previewAgent's result | 400 broken file.
    "POST /api/agents/import/preview": async (req, res) => {
      sendJson(res, 200, await agents.previewAgent(await readBytes(req, MAX_TOTAL_BYTES)));
    },

    // Body: the file's raw bytes. ?clash=keep-both imports next to a same-named agent.
    // → 200 { agent, reembedded, skippedSkills } | 409 { clash: { name, existingId } } | 400 broken file.
    "POST /api/agents/import": async (req, res, { query, traceId }) => {
      const bytes = await readBytes(req, MAX_TOTAL_BYTES);
      const result = await agents.importAgent(bytes, { clash: query.get("clash") ?? undefined, traceId });
      sendJson(res, result.clash ? 409 : 200, result);
    },
  };
}
