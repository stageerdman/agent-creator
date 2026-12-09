// Static server for the loop-video scene.
//   /            -> src/server/public (the app's real pages, styles and modules)
//   /loop/...    -> presentation/loop-video (the scene that drives them)
// The two real pages are served without their boot <script type="module"> so the
// scene can set their state itself, frame by frame (no server, no timers).
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname } from "node:path";

const PUBLIC = new URL("../../src/server/public/", import.meta.url);
const HERE = new URL("./", import.meta.url);
const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".mjs": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8", ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg",".mp4": "video/mp4", ".webm": "video/webm", ".json": "application/json" };
const STRIP = new Set(["new-agent.html", "agent-page.html"]);

export function startServer(port = Number(process.env.PORT) || 3505) {
  const server = createServer(async (req, res) => {
    const path = decodeURIComponent(new URL(req.url, "http://x").pathname);
    if (path.includes("..")) return res.writeHead(400).end();
    const [base, name] = path.startsWith("/loop/") ? [HERE, path.slice(6) || "scene.html"] : [PUBLIC, path.slice(1) || "new-agent.html"];
    try {
      let body = await readFile(new URL(name, base));
      if (base === PUBLIC && STRIP.has(name)) body = String(body).replace(/<script type="module">[\s\S]*?<\/script>/g, "");
      res.writeHead(200, { "content-type": TYPES[extname(name)] ?? "application/octet-stream", "cache-control": "no-store" });
      res.end(body);
    } catch {
      res.writeHead(404).end("not found");
    }
  });
  return new Promise((resolve) => server.listen(port, "127.0.0.1", () => resolve(server)));
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const server = await startServer();
  console.log(`loop scene on http://127.0.0.1:${server.address().port}/loop/scene.html`);
}
