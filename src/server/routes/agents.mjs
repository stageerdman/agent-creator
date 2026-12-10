// The creator's HTTP surface: thin wrappers over src/creator's use cases.
// A missing agent throws AgentNotFound; the app's error handler makes it a 404.
// Files, sections and texts are in material.mjs; talking to the agent in talks.mjs.

import { allocations } from "../../creator/index.mjs";
import { readJson, requireMessage, requireQuery, sendJson, streamEvents } from "../http.mjs";

export function agentRoutes(agents) {
  return {
    "POST /api/agents": async (_req, res) => sendJson(res, 200, await agents.create()),
    "GET /api/agents": async (_req, res) => sendJson(res, 200, await agents.list()),
    "GET /api/agents/:id": async (_req, res, { params }) => sendJson(res, 200, await agents.get(params.id)),
    "DELETE /api/agents/:id": async (_req, res, { params }) => {
      await agents.remove(params.id);
      sendJson(res, 200, { deleted: params.id });
    },

    // A message sent while a turn is thinking waits in line, CLI-style: its
    // stream opens with queued {} and runs once the turn before it is over.
    // SSE: queued {}? → delta* → card { card } when a typed path or the
    // Sketcher opened a folder card → draft { draft, changed } and/or files { files, changed }
    // (each only if something changed) → intake { added, skipped,
    // rules: [{ to, picked, only }] } once when rules were asked, then allocate { file, section } per
    // changed file and section it now goes to ("none" if it feeds nothing; nothing is read
    // until the user presses Build) → build-card { card } when the Sketcher proposes a Build → ready { type, ready: true }
    // only when the creator flags the agent ready (never once kept) → done { say, sessionId, ready } | error.
    // A stopped turn (running or waiting) ends with error { kind: "cancelled" } and saves nothing.
    "POST /api/agents/:id/chat": async (req, res, { params, traceId }) => {
      const message = requireMessage(await readJson(req));
      await agents.get(params.id); // 404 before the stream opens
      await streamEvents(res, traceId, async ({ send, signal }) => {
        const onQueued = () => send("queued", {});
        const onSay = (text) => send("delta", { text });
        const turn = await agents.chat(params.id, message, { onQueued, onSay, signal, traceId });
        if (turn.card) send("card", { card: turn.card });
        if (turn.changed.length) send("draft", { draft: turn.draft, changed: turn.changed });
        if (turn.filesChanged.length) send("files", { files: turn.files, changed: turn.filesChanged });
        if (turn.intake) send("intake", turn.intake);
        for (const allocation of allocations(turn.files, turn.filesChanged)) send("allocate", allocation);
        if (turn.buildCard) send("build-card", { card: turn.buildCard });
        if (turn.ready) send("ready", { type: "ready", ready: true });
        send("done", { say: turn.say, sessionId: turn.sessionId, ready: turn.ready });
      });
    },

    // The folder card's answer: { answer: "yes", path } (picked in Finder) or
    // { answer: "no" }. SSE: files { files }* as the granted folder is
    // scanned → done { card, grants, added, dna? } | error (a folder that
    // can't be opened is bad-input; the card stays open).
    "POST /api/agents/:id/cards/:cardId": async (req, res, { params, traceId }) => {
      const reply = await readJson(req);
      await agents.get(params.id);
      await streamEvents(res, traceId, async ({ send, signal }) => {
        const onFiles = (files) => send("files", { files });
        send("done", await agents.answerFolderCard(params.id, params.cardId, reply, { onFiles, signal, traceId }));
      });
    },

    // Folders → Take back: ?path=<granted folder> → { folder, learned, removed, grants, dna }.
    "DELETE /api/agents/:id/grants": async (_req, res, { params, query, traceId }) =>
      sendJson(res, 200, await agents.takeBackFolder(params.id, requireQuery(query, "path"), { traceId })),

    // Take back's Undo: { path } → SSE files { files }* → done { folder, receipt, grants, added, dna }.
    "POST /api/agents/:id/grants": async (req, res, { params, traceId }) => {
      const { path } = await readJson(req);
      await agents.get(params.id);
      await streamEvents(res, traceId, async ({ send, signal }) => {
        const onFiles = (files) => send("files", { files });
        send("done", await agents.regrantFolder(params.id, path, { onFiles, signal, traceId }));
      });
    },

    // Esc: stops the creator's running turn and any waiting behind it. → { stopped: count }.
    "POST /api/agents/:id/stop": async (_req, res, { params, traceId }) => {
      await agents.get(params.id);
      sendJson(res, 200, agents.stop(params.id, { traceId }));
    },

    // ?keep=1: an edit from the created agent's own page; it stays created.
    "PUT /api/agents/:id/draft": async (req, res, { params, query }) =>
      sendJson(res, 200, await agents.edit(params.id, await readJson(req), { keep: query.get("keep") === "1" })),

    // Leaving agent design (back to Home). Body: the fields not autosaved yet,
    // e.g. { name } typed a moment ago, or nothing. A plain POST, so
    // navigator.sendBeacon works on pagehide too. → the agent's Home row
    // { id, isDraft, draft: { name, status, description }, … }, or null when
    // it was never started (Home doesn't show it).
    "POST /api/agents/:id/leave": async (req, res, { params }) =>
      sendJson(res, 200, await agents.leave(params.id, await readJson(req))),

    // The agent's icon, worked out fresh from what is stored (look.mjs iconOf):
    // → { seed, bornAt, dna }. The seed changes only by the user's "New icon".
    "GET /api/agents/:id/icon": async (_req, res, { params }) => sendJson(res, 200, await agents.icon(params.id)),

    // Home → "New icon": no body (a fresh seed) or its Undo { seed } (the
    // earlier one back). → { look, previous }.
    "POST /api/agents/:id/icon/regenerate": async (req, res, { params }) => {
      const { seed } = (await readJson(req)) ?? {};
      sendJson(res, 200, await agents.reseedIcon(params.id, { seed }));
    },

    // The Keep button.
    "POST /api/agents/:id/save": async (_req, res, { params }) => sendJson(res, 200, await agents.keep(params.id)),
  };
}
