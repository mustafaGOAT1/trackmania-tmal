// Static server for _site that mimics GitHub Pages: the site lives under /trackmania-tmal/,
// missing files get 404.html. Used by Playwright tests and for local preview.
import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { extname, join, normalize, resolve } from "node:path";

const ROOT = resolve("_site");
const PREFIX = (process.env.PATH_PREFIX ?? "/trackmania-tmal/").replace(/\/$/, "");
const PORT = Number(process.env.PORT ?? 8080);
const TYPES = { ".html": "text/html; charset=utf-8", ".css": "text/css", ".js": "text/javascript", ".svg": "image/svg+xml", ".png": "image/png", ".woff2": "font/woff2", ".xml": "application/xml", ".txt": "text/plain", ".ics": "text/calendar", ".json": "application/json" };

async function resolveFile(urlPath) {
  const safe = normalize(decodeURIComponent(urlPath)).replace(/^[\\/]+/, "");
  let file = join(ROOT, safe);
  if (!file.startsWith(ROOT)) return null;
  try {
    if ((await stat(file)).isDirectory()) file = join(file, "index.html");
    await stat(file);
    return file;
  } catch { return null; }
}

createServer(async (req, res) => {
  const { pathname } = new URL(req.url, "http://localhost");
  if (pathname === PREFIX) { res.writeHead(301, { Location: PREFIX + "/" }); return res.end(); }
  const file = pathname.startsWith(PREFIX + "/") ? await resolveFile(pathname.slice(PREFIX.length)) : null;
  if (!file) {
    res.writeHead(404, { "Content-Type": TYPES[".html"] });
    return res.end(await readFile(join(ROOT, "404.html")).catch(() => "Not found"));
  }
  res.writeHead(200, { "Content-Type": TYPES[extname(file)] ?? "application/octet-stream" });
  res.end(await readFile(file));
}).listen(PORT, "127.0.0.1", () => console.log(`Serving _site at http://127.0.0.1:${PORT}${PREFIX}/`));
