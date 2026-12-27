import { atlases } from "../../engine/assets/images.js";
import { canvas } from "../../engine/rendering/canvas.js";

export function sprite(sheet, col, row, columns, rows, height, width, cuts) {
  const src = atlases[sheet],
    w = cuts ? cuts[col + 1] - cuts[col] : src.width / columns,
    h = src.height / rows;
  const img = canvas(width ?? Math.round((height * w) / h), height),
    ctx = img.getContext("2d", { willReadFrequently: true });
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(src, cuts ? cuts[col] : col * w, row * h, w, h, 0, 0, img.width, height);
  const data = ctx.getImageData(0, 0, img.width, height),
    p = data.data;
  for (let j = 0; j < p.length; j += 4) {
    p[j + 3] = p[j + 3] > 125 ? 255 : 0;
    for (let i = 0; i < 3; i++) p[j + i] = p[j + i] * 1.12 + 3;
  }
  ctx.putImageData(data, 0, 0);
  return img;
}
