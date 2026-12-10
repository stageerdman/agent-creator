// The agent's face and soul (Reports/character-photo-spec.md §7): one write
// path for the photo or a chosen sitting, the photo itself, and the soul's ideas.

import { readFile } from "node:fs/promises";
import { MAX_FACE_BYTES } from "../../creator/face/jpeg.mjs";
import { readBytes, readJson, sendJson } from "../http.mjs";

// The URL's ?v= changes with the bytes, so the browser may keep it for good (S4).
const FOREVER = "private, max-age=31536000, immutable";
const isJpeg = (req) => /^image\/jpeg\b/i.test(req.headers["content-type"] ?? "");

export function faceRoutes(agents) {
  return {
    // image/jpeg (512×512, ≤ 2 MB) → { photo }; JSON { seed } → { seed }.
    "PUT /api/agents/:id/face": async (req, res, { params, traceId }) => {
      if (isJpeg(req)) return sendJson(res, 200, await agents.setPhoto(params.id, await readBytes(req, MAX_FACE_BYTES), { traceId }));
      const { seed } = (await readJson(req)) ?? {};
      sendJson(res, 200, await agents.chooseSeed(params.id, seed));
    },

    // → { photo: null }; the fireflies come back.
    "DELETE /api/agents/:id/face": async (_req, res, { params, traceId }) =>
      sendJson(res, 200, await agents.removePhoto(params.id, { traceId })),

    "GET /api/agents/:id/face.jpg": async (_req, res, { params }) => {
      const bytes = await readFile(await agents.photoFile(params.id));
      res.writeHead(200, { "content-type": "image/jpeg", "cache-control": FOREVER, "content-length": bytes.length });
      res.end(bytes);
    },

    // → { dna, ideas: [{ text, files, by? }], tagged }.
    "GET /api/agents/:id/soul": async (_req, res, { params }) => sendJson(res, 200, await agents.soul(params.id)),
  };
}
