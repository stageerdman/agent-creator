// Static server for the feature scenes.
//   /             -> src/server/public (the app's real styles and modules)
//   /features/... -> presentation/features (the four staged scenes)
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname } from "node:path";

const PUBLIC = new URL("../../src/server/public/", import.meta.url);
const HERE = new URL("./", import.meta.url);
const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".mjs": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8", ".svg": "image/svg+xml", ".png": "image/png" };

export function startServer(port = Number(process.env.PORT) || 3505) {
  const server = createServer(async (req, res) => {
    const path = decodeURIComponent(new URL(req.url, "http://x").pathname);
    if (path.includes("..")) return res.writeHead(400).end();
    const [base, name] = path.startsWith("/features/") ? [HERE, path.slice(10) || "1-drop.html"] : [PUBLIC, path.slice(1)];
    try {
      const body = await readFile(new URL(name, base));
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
  console.log(`feature scenes on http://127.0.0.1:${server.address().port}/features/1-drop.html`);
}
