// A small static server for this folder: `npm start`, then open the printed link. It serves the
// lab under /python-lab/, as GitHub Pages does, so that a link that breaks there breaks here too.
import { readFile } from "node:fs/promises";
import { createServer } from "node:http";
import { extname, join, normalize, sep } from "node:path";
import { fileURLToPath } from "node:url";

const folder = fileURLToPath(new URL("..", import.meta.url));
const base = "/python-lab/";
const port = Number(process.env.PORT ?? 8090);
const types = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
};

const server = createServer(async (request, response) => {
  try {
    const { pathname } = new URL(request.url, "http://localhost");
    if (pathname === "/" || `${pathname}/` === base) {
      return response.writeHead(302, { Location: base }).end();
    }
    if (!pathname.startsWith(base)) throw new Error("Outside the lab");
    const file = normalize(join(folder, decodeURIComponent(pathname.slice(base.length))));
    if (!file.startsWith(folder)) throw new Error("Outside the folder");
    const path = file.endsWith(sep) ? join(file, "index.html") : file;
    const body = await readFile(path);
    response.writeHead(200, {
      "Content-Type": types[extname(path)] ?? "application/octet-stream",
      "Cache-Control": "no-store",
    });
    response.end(body);
  } catch {
    response.writeHead(404).end("Not found");
  }
});

// Only this computer can connect.
server.listen(port, "127.0.0.1", () =>
  console.log(`http://localhost:${server.address().port}${base}`),
);
