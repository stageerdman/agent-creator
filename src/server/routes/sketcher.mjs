// The Settings page's Sketcher tab: read and save the Sketcher's
// Instructions, list its tools. Thin wrappers over agents.mjs
// (src/creator/sketcher/).

import { readJson, sendJson } from "../http.mjs";

export function sketcherRoutes(agents) {
  return {
    // → { text, isDefault }: the built-in Instructions until the user saves some.
    "GET /api/sketcher/instructions": async (_req, res) =>
      sendJson(res, 200, await agents.getSketcherInstructions()),

    // { text } → { text, isDefault }. The Sketcher's next turn uses them; 400 when empty.
    "PUT /api/sketcher/instructions": async (req, res) =>
      sendJson(res, 200, await agents.saveSketcherInstructions((await readJson(req)).text)),

    // "Use the original": → { text: the built-in, isDefault: true }
    "DELETE /api/sketcher/instructions": async (_req, res) =>
      sendJson(res, 200, await agents.resetSketcherInstructions()),

    // → [{ key, name, description }]
    "GET /api/sketcher/tools": async (_req, res) => sendJson(res, 200, agents.sketcherTools()),
  };
}
