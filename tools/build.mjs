// Native import maps keep module scope and cycles intact in the standalone file.
import { readFile, mkdir, writeFile } from "node:fs/promises";
import { posix as path } from "node:path";
const root = new URL("../", import.meta.url);
const read = (file) => readFile(new URL(file, root), "utf8");
const imports = {};
import { buildAtlases } from "./atlases.mjs";
import { backgrounds } from "../src/content/sprites.js";
const files = await buildAtlases();
const images = {};
for (const name of Object.values(backgrounds)) files.set(name, await readFile(new URL(name, root)));
for (const [name, bytes] of files)
  images[name] = name.endsWith(".json")
    ? JSON.parse(bytes)
    : "data:image/png;base64," + bytes.toString("base64");
const queue = new Set(["src/main.js"]);
for (const file of queue) {
  let source = await read(file);
  // Resolve each static relative import against its original directory before moving to a data URL.
  source = source.replace(
    /(\b(?:from|import)\s*["'])(\.{1,2}\/[^"']+)(["'])/g,
    (_, prefix, relative, end) => {
      const next = path.normalize(path.join(path.dirname(file), relative));
      if (!next.startsWith("src/") || !next.endsWith(".js")) throw Error("Unknown import " + next);
      queue.add(next);
      return prefix + "ashbound/" + next + end;
    },
  );
  imports["ashbound/" + file] = "data:text/javascript;base64," + Buffer.from(source).toString("base64");
}
if (!Object.keys(images).length) throw Error("Empty image manifest");
const css = await read("styles/game.css");
const entry = '<script type="module" src="src/main.js"></script>';
let page = await read("index.html");
if (!page.includes(entry)) throw Error("Missing entry module");
page = page
  .replace(" data-source-page", "")
  .replace('<link rel="stylesheet" href="styles/game.css">', () => "<style>" + css + "</style>")
  .replace(entry, () =>
    [
      '<script id="embedded-art" type="application/json">' + JSON.stringify(images) + "</script>",
      '<script type="importmap">' + JSON.stringify({ imports }) + "</script>",
      '<script type="module">import "ashbound/src/main.js";</script>',
    ].join("\n"),
  );
await mkdir(new URL("dist/", root), { recursive: true });
await writeFile(new URL("dist/ASHBOUND.html", root), page);
console.log("dist/ASHBOUND.html", queue.size, "modules,", Object.keys(images).length, "embedded files");
