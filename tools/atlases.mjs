import { PNG } from "pngjs";
import { readFile, mkdir, writeFile, readdir } from "node:fs/promises";
import { sprites, backgrounds } from "../src/content/sprites.js";
import { pathToFileURL } from "node:url";
const root = new URL("../", import.meta.url);
const read = (file) => readFile(new URL(file, root));
export const output = "dist/atlases/";
const order = ({ meta: a }, { meta: b }) => (a.key < b.key ? -1 : a.key > b.key ? 1 : 0);

// One-pixel transparent gutters. Copy RGBA bytes directly, including RGB under zero alpha.
export function pack(frames) {
  const widthLimit = 1024,
    entries = {};
  let x = 1,
    y = 1,
    height = 0,
    width = 0;
  for (const { png, meta } of [...frames].sort(order)) {
    const { width: w, height: h } = png;
    if (w + 2 > widthLimit) throw Error("Frame too wide: " + meta.key);
    if (x + w + 1 > widthLimit) {
      x = 1;
      y += height + 2;
      height = 0;
    }
    if (entries[meta.key]) throw Error("Duplicate sprite: " + meta.key);
    entries[meta.key] = { ...meta, x, y, w, h };
    x += w + 2;
    width = Math.max(width, x - 1);
    height = Math.max(height, h);
  }
  const atlas = new PNG({ width, height: y + height + 1 });
  atlas.data.fill(0);
  for (const { png, meta } of frames) {
    const { x, y, w, h } = entries[meta.key];
    PNG.bitblt(png, atlas, 0, 0, w, h, x, y);
  }
  return { png: PNG.sync.write(atlas, { filterType: 4, deflateLevel: 9 }), entries };
}
export async function buildAtlases(check = false) {
  const files = new Map(),
    groups = new Map();
  const inventory = new Set(
    (await readdir(new URL("assets/sprites/", root), { recursive: true }))
      .map((s) => s.replaceAll("\\", "/"))
      .filter((s) => s.endsWith(".png")),
  );
  for (const file of Object.values(backgrounds)) PNG.sync.read(await read(file));
  for (const meta of sprites) {
    const file = meta.key + ".png";
    if (!inventory.delete(file)) throw Error("Missing or repeated source: " + file);
    const png = PNG.sync.read(await read("assets/sprites/" + file));
    if (!groups.has(meta.group)) groups.set(meta.group, []);
    groups.get(meta.group).push({ png, meta });
  }
  if (inventory.size) throw Error("Unregistered sprites: " + [...inventory].join(", "));
  for (const [name, frames] of groups) {
    const { entries, png } = pack(frames);
    const image = output + name + ".png";
    files.set(image, png);
    files.set(output + name + ".json", Buffer.from(JSON.stringify({ image, entries }, null, 2) + "\n"));
  }
  if (!check) await mkdir(new URL(output, root), { recursive: true });
  for (const [path, data] of files) {
    const previous = await read(path).catch((e) => {
      if (e.code !== "ENOENT") throw e;
      return null;
    });
    if (previous?.equals(data)) continue;
    if (check) throw Error("Atlas missing or stale: " + path + " (npm run assets:build)");
    await writeFile(new URL(path, root), data);
  }
  console.log(sprites.length + " sprites / " + groups.size + " atlases");
  return files;
}
if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url)
  await buildAtlases(process.argv.includes("--check"));
