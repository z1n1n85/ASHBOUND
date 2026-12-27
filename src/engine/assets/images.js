import { canvas } from "../rendering/canvas.js";

const embedded = JSON.parse(document.querySelector("#embedded-art")?.textContent || "{}");
async function image(file) {
  const img = new Image();
  img.src = embedded[file] || file;
  await img.decode();
  return img;
}
async function coordinates(file) {
  if (embedded[file]) return embedded[file];
  const response = await fetch(file);
  if (!response.ok) throw Error("Missing atlas " + file);
  return response.json();
}
export async function loadImages(backgrounds, definitions) {
  const images = {},
    frames = new Map();
  async function loadGroup(group) {
    const { image: file, entries } = await coordinates("dist/atlases/" + group + ".json");
    const sheet = await image(file);
    for (const { key, x, y, w, h } of Object.values(entries)) {
      if (
        frames.has(key) ||
        x < 0 ||
        y < 0 ||
        w <= 0 ||
        h <= 0 ||
        x + w > sheet.width ||
        y + h > sheet.height
      )
        throw Error("Invalid frame " + key);
      const frame = canvas(w, h),
        ctx = frame.getContext("2d");
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(sheet, x, y, w, h, 0, 0, w, h);
      frames.set(key, frame);
    }
  }
  await Promise.all([
    ...Object.entries(backgrounds).map(async ([id, file]) => {
      images[id] = await image(file);
    }),
    ...Array.from(new Set(definitions.map((d) => d.group)), loadGroup),
  ]);
  for (const { key } of definitions) if (!frames.has(key)) throw Error("Missing sprite " + key);
  return { images, frame: (key) => frames.get(key) };
}
