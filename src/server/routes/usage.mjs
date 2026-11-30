// Token usage for Settings · Consumption (TOKEN-USAGE roadmap, update v1.md
// has the shape). A thin wrapper over src/usage/usageReport.mjs.

import { BadRequest, sendJson } from "../http.mjs";
import { RANGES, usageReport } from "../../usage/index.mjs";

// `agentNames()` → Map of agentId → current name; deleted agents are absent.
export function usageRoutes({ book, agentNames }) {
  return {
    // ?range=today|7d|30d|all (default all) → { range, since, total, bySource, byAgent, byDay }.
    "GET /api/usage": async (_req, res, { query }) => {
      const range = query.get("range") ?? "all";
      if (!RANGES.includes(range)) throw new BadRequest(`\`range\` must be one of: ${RANGES.join(", ")}.`);
      const [records, names] = await Promise.all([book.all(), agentNames()]);
      sendJson(res, 200, usageReport(records, { range, nameOf: (id) => names.get(id) ?? null }));
    },
  };
}
