// The agent file (P6): one agent out as a `.agent` zip, one zip in as a new agent.

import { MAX_TOTAL_BYTES } from "../../creator/agentFile/safePaths.mjs";
import { readBytes, sendJson } from "../http.mjs";

export function agentFileRoutes(agents) {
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

    // Body: the file's raw bytes. ?clash=keep-both imports next to a same-named agent.
    // → 200 { agent, reembedded, skippedSkills } | 409 { clash: { name, existingId } } | 400 broken file.
    "POST /api/agents/import": async (req, res, { query, traceId }) => {
      const bytes = await readBytes(req, MAX_TOTAL_BYTES);
      const result = await agents.importAgent(bytes, { clash: query.get("clash") ?? undefined, traceId });
      sendJson(res, result.clash ? 409 : 200, result);
    },
  };
}
