// The local app: a tiny router over the engine and the creator. Both are
// passed in, so tests run the real server against the fake CLI and a temp
// agent store.

import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { BadRequest, sendJson } from "./http.mjs";
import { matchRoute } from "./router.mjs";
import { agentRoutes } from "./routes/agents.mjs";
import { faceRoutes } from "./routes/face.mjs";
import { askRoute } from "./routes/ask.mjs";
import { capabilityRoutes } from "./routes/capabilities.mjs";
import { qualityRoutes } from "./routes/quality.mjs";
import { knowledgeRoutes } from "./routes/knowledge.mjs";
import { materialRoutes } from "./routes/material.mjs";
import { mockRoutes } from "./routes/mock.mjs";
import { personaRoutes } from "./routes/persona.mjs";
import { sketcherRoutes } from "./routes/sketcher.mjs";
import { pickFolderRoute } from "./routes/pickFolder.mjs";
import { macShellRoutes } from "./routes/macShell.mjs";
import { talkRoutes } from "./routes/talks.mjs";
import { usageRoutes } from "./routes/usage.mjs";
import { workflowRoutes } from "./routes/workflows.mjs";
import { buildRoutes } from "./routes/build.mjs";
import { agentFileRoutes } from "./routes/agentFile.mjs";
import { createUsageBook, meterEngine } from "../usage/index.mjs";
import { createAgents, createAgentStore } from "../creator/index.mjs";
import { summary } from "../creator/agents.mjs";
import { homeAgents } from "./mock/demoAgents.mjs";
import { createLogger, newTraceId } from "../log/logger.mjs";

const log = createLogger("server");
const PUBLIC = new URL("./public/", import.meta.url);
// Every script the page imports; a module missing here 404s and the page stays blank.
const PAGE_MODULES = ["agent-list", "firefly-gather", "firefly-orbit", "fireflies-dna", "agent-icon", "file-intake", "creation-screen", "left-side", "new-agent", "markdown", "agent-page", "quality-view", "capability-view", "level-menu", "inline-field", "file-row", "dna-view", "run-view", "run-model", "run-flies", "breath", "run-card", "run-notify", "post-stream", "home-button", "settings", "settings-corner", "settings-tabs", "consumption", "mock-data", "know-view", "face-view", "icon-mock","share-view", "one-panel", "delete-agent", "stuck-rule", "card-menu", "export-import-mock", "ask-card", "agent-chat", "talk-list", "talk-history", "folder-card", "folders-section"];

function staticFile(name, contentType) {
  return async (_req, res) => {
    res.writeHead(200, { "content-type": contentType });
    res.end(await readFile(new URL(name, PUBLIC)));
  };
}

// `embedder` and `transcriber` default to the local models (agents.mjs); tests pass fakes.
// `picker` swaps the Finder dialog's runner in tests (pickFolder.mjs).
// `shell`: { inApp } inside the Mac app (main.mjs), plus a fake osascript runner in tests (macShell.mjs).
// Every AI call goes through the metered engine, so each one lands in the usage book.
export function createApp(engine, { store = createAgentStore(), embedder, transcriber, picker, shell } = {}) {
  const book = createUsageBook({ home: store.home });
  const metered = meterEngine(engine, book);
  const agents = createAgents({ store, engine: metered, embedder, transcriber });
  const agentNames = async () => new Map((await store.listAgents()).map(({ id, draft }) => [id, draft.name]));
  const routes = {
    "GET /": staticFile("agent-home.html", "text/html; charset=utf-8"),
    "GET /new": staticFile("new-agent.html", "text/html; charset=utf-8"),
    // A home row opens here: the agent's own page on the Fireflies background.
    "GET /agents/:id": staticFile("agent-page.html", "text/html; charset=utf-8"),
    // Settings: reached from Home's top bar only (the Sketcher's Instructions and tools).
    "GET /settings": staticFile("settings.html", "text/html; charset=utf-8"),
    // The home's mock sets (0, 1, 10, 50), in the real /api/agents shape: `/?demo=50`.
    // The one screen background every page links first (Reports/launch-and-glass.md).
    "GET /app-background.css": staticFile("app-background.css", "text/css; charset=utf-8"),
    // The app's logo in the tab: the hand-drawn 16 and 32 px marks (copies of design/logo/png).
    "GET /favicon-16.png": staticFile("favicon-16.png", "image/png"),
    "GET /favicon-32.png": staticFile("favicon-32.png", "image/png"),
    "GET /favicon.ico": staticFile("favicon-32.png", "image/png"),
    "GET /mock/home/:count": async (_req, res, { params }) => sendJson(res, 200, homeAgents(params.count).map(summary)),
    ...Object.fromEntries(PAGE_MODULES
      .map((name) => [`GET /${name}.js`, staticFile(`${name}.js`, "text/javascript; charset=utf-8")])),
    ...mockRoutes(),
    "GET /api/health": async (_req, res) => sendJson(res, 200, await engine.checkCli()),
    "POST /api/ask": askRoute(metered),
    ...usageRoutes({ book, agentNames }),
    ...agentRoutes(agents),
    ...faceRoutes(agents),
    ...talkRoutes(agents),
    ...materialRoutes(agents),
    ...knowledgeRoutes(agents),
    ...personaRoutes(agents),
    ...capabilityRoutes(agents),
    ...qualityRoutes(agents),
    ...sketcherRoutes(agents),
    ...pickFolderRoute(picker),
    ...macShellRoutes(shell),
    ...workflowRoutes(agents),
    ...buildRoutes(agents),
    ...agentFileRoutes(agents, shell),
  };

  return createServer(async (req, res) => {
    const traceId = newTraceId();
    const url = new URL(req.url, "http://local");
    const match = matchRoute(routes, req.method, url.pathname);
    if (!match) return sendJson(res, 404, { error: "Not found." });
    try {
      await match.handler(req, res, { traceId, params: match.params, query: url.searchParams });
    } catch (error) {
      handleError(error, req, res, traceId);
    }
  });
}

const STATUS_OF_KIND = { "bad-input": 400, "not-found": 404, "not-built": 409 };

// The one place request errors are reported.
function handleError(error, req, res, traceId) {
  const status = error instanceof BadRequest ? 400 : STATUS_OF_KIND[error.kind] ?? 500;
  if (status === 500) log.error("request", "unhandled", { traceId, method: req.method, url: req.url, error });
  if (res.headersSent) return res.end();
  sendJson(res, status, { error: status === 500 ? "Internal error." : error.message, traceId });
}
