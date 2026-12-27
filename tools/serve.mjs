import { pathToFileURL } from "node:url";
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname } from "node:path";

import { watch } from "node:fs";
import { buildAtlases } from "./atlases.mjs";
const root = new URL("../", import.meta.url);
export async function serve(port = Number(process.env.PORT || 8080)) {
  await buildAtlases();
  let pending = Promise.resolve(),
    timer;
  const watcher = watch(new URL("assets/sprites/", root), { recursive: true }, () => {
    clearTimeout(timer);
    timer = setTimeout(() => {
      pending = pending.then(() => buildAtlases()).catch((error) => console.error(error.message));
    }, 100);
  });

  const types = {
    ".html": "text/html; charset=utf-8",
    ".css": "text/css; charset=utf-8",
    ".js": "text/javascript; charset=utf-8",
    ".json": "application/json",
    ".png": "image/png",
  };
  const server = createServer(async (req, res) => {
    try {
      let { pathname } = new URL(req.url, "http://127.0.0.1");
      if (pathname === "/") pathname = "/index.html";
      const type = types[extname(pathname)];
      if (
        !type ||
        !/^\/(?:index\.html|(?:src|styles|assets|dist\/atlases)\/[\w/-]+(?:\.\w+)+)$/.test(pathname)
      )
        throw Error("Unknown file");
      if (pathname.startsWith("/dist/atlases/")) await pending;
      const bytes = await readFile(new URL(pathname.slice(1), root));
      res.writeHead(200, { "Content-Type": type, "Cache-Control": "no-store" });
      res.end(bytes);
    } catch {
      res.writeHead(404);
      res.end("Not found");
    }
  });

  function cleanup() {
    watcher.close();
    clearTimeout(timer);
  }
  server.once("close", cleanup);
  await new Promise((resolve, reject) => {
    server.once("error", (err) => {
      cleanup();
      reject(err);
    });
    server.listen(port, "127.0.0.1", resolve);
  });
  return server;
}
if (pathToFileURL(process.argv[1]).href === import.meta.url) {
  const server = await serve();
  console.log("ASHBOUND http://127.0.0.1:" + server.address().port + "/  (Ctrl+C)");
}
