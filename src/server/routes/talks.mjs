// Talking to the kept agent and its talk history (FULL-UX 4.1-4.3). Thin
// wrappers over src/creator/agentTalk.mjs and talks/talkBook.mjs. A talk
// summary is { id, title, named, createdAt, updatedAt, count, last } (`last`:
// the last line said, { who, text } cut short, or null); an unknown
// talk is a 404 (TalkNotFound).

import { BadRequest, readJson, requireMessage, sendJson, streamEvents } from "../http.mjs";

// Optional in a talk body: absent means the open talk.
function talkIdOf({ talkId }) {
  if (talkId !== undefined && typeof talkId !== "string") throw new BadRequest("`talkId` must be a string.");
  return talkId;
}

// Where the user talks from, for token usage: the build screen's test
// ground or the agent's own page (default).
const TALK_FROM = ["test-ground", "conversations"];
function fromOf({ from = "conversations" }) {
  if (!TALK_FROM.includes(from)) throw new BadRequest(`\`from\` must be one of: ${TALK_FROM.join(", ")}.`);
  return from;
}

export function talkRoutes(agents) {
  return {
    // Body { message, talkId?, from? }. SSE: delta* → done { say, used: [{ kind, name }],
    // sources: [{ file, passage }], talkId } | error. The talk becomes the open one.
    "POST /api/agents/:id/talk": async (req, res, { params, traceId }) => {
      const body = await readJson(req);
      const message = requireMessage(body);
      const talkId = talkIdOf(body);
      const from = fromOf(body);
      await agents.canTalk(params.id); // 404 / 400 (not created yet) before the stream opens
      if (talkId) await agents.readTalk(params.id, talkId); // 404 before the stream opens
      await streamEvents(res, traceId, async ({ send, signal }) => {
        const onSay = (text) => send("delta", { text });
        send("done", await agents.talk(params.id, message, { talkId, onSay, signal, traceId, from }));
      });
    },

    // → { open, talks } newest first; ?q= → [summary + { line }] of the talks
    // that match, `line` the first matching { who, text } (null: title only).
    "GET /api/agents/:id/talks": async (_req, res, { params, query }) => {
      const q = query.get("q")?.trim();
      sendJson(res, 200, q ? await agents.searchTalks(params.id, q) : await agents.listTalks(params.id));
    },

    // New talk → its summary (an empty open talk is reused).
    "POST /api/agents/:id/talks": async (_req, res, { params }) => sendJson(res, 200, await agents.startTalk(params.id)),

    // → summary + { lines }.
    "GET /api/agents/:id/talks/:talkId": async (_req, res, { params }) =>
      sendJson(res, 200, await agents.readTalk(params.id, params.talkId)),

    // Reopen a past talk → summary + { lines }; the next message without a
    // talkId carries it on, and the agent page shows it.
    "POST /api/agents/:id/talks/:talkId/open": async (_req, res, { params }) =>
      sendJson(res, 200, await agents.openTalk(params.id, params.talkId)),

    // Body { title }; "" gives the automatic title back. → the summary.
    "PUT /api/agents/:id/talks/:talkId": async (req, res, { params }) =>
      sendJson(res, 200, await agents.renameTalk(params.id, params.talkId, (await readJson(req)).title)),

    // → { open }: the talk open now (the newest left, or null).
    "DELETE /api/agents/:id/talks/:talkId": async (_req, res, { params }) =>
      sendJson(res, 200, await agents.removeTalk(params.id, params.talkId)),
  };
}
