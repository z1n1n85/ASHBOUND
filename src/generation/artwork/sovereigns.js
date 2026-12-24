import { art, black as k, bone as b, dust as d, steel as s, fire as f, lit } from "./drawing.js";
import { atlases } from "../../engine/assets/images.js";
import { canvas } from "../../engine/rendering/canvas.js";
import { packedPalette as colors, quantize } from "../../engine/rendering/palette.js";

const blue = "#6fc1ce";
export const lords = [];

// Key the neutral backing out at source resolution. Otherwise its light pixels
// get averaged into the dark wing tips and cables during downsampling.
function cutout() {
  const src = atlases[11],
    mask = canvas(src.width, src.height),
    ctx = mask.getContext("2d");
  ctx.drawImage(src, 0, 0);
  const image = ctx.getImageData(0, 0, src.width, src.height),
    p = image.data;
  for (let i = 0; i < p.length; i += 4) {
    const r = p[i],
      g = p[i + 1],
      b = p[i + 2];
    const matte = r > 98 && r < 246 && Math.max(r, g, b) - Math.min(r, g, b) < 15;
    p[i + 3] = p[i + 3] < 216 || matte ? 0 : 255;
  }
  ctx.putImageData(image, 0, 0);
  return mask;
}

function bossFrame(sheet, z, row) {
  // The spread wings extend a little past the last third of the atlas.
  const cuts = [0, 512, 1000, 1536],
    width = cuts[z + 1] - cuts[z];
  const h = 96,
    w = Math.round((width * h) / 512),
    img = canvas(w, h),
    c = img.getContext("2d");
  c.imageSmoothingQuality = "high";
  c.drawImage(sheet, cuts[z], 512 * row, width, 512, 0, 0, w, h);
  const image = c.getImageData(0, 0, w, h),
    p = image.data,
    pixels = new Uint32Array(p.buffer);
  const solid = new Uint8Array(w * h);
  for (let i = 0; i < pixels.length; i++) {
    const j = 4 * i;
    if (p[j + 3] < 105) continue;
    solid[i] = 1;
    const r = p[j],
      g = p[j + 1],
      b = p[j + 2];
    const light = 1.23;
    p[j] = r * light;
    p[j + 1] = g * light;
    p[j + 2] = b * light;
    if (z === 0 && g > r + 12 && b > r + 12) pixels[i] = colors[13];
    if (z === 1 && r > 80 && r > 1.8 * g && g < 100) pixels[i] = colors[11];
  }
  quantize(pixels);
  for (let i = 0; i < pixels.length; i++) {
    if (solid[i]) continue;
    const edge =
      (i % w > 0 && solid[i - 1]) || (i % w < w - 1 && solid[i + 1]) || solid[i + w] || solid[i - w];
    pixels[i] = edge ? colors[0] : 0;
  }
  // Eye glints and the visor are only a few pixels wide at game scale.
  if (z === 1) {
    for (const x of row ? [47, 53] : [45, 52]) {
      const eye = (row ? 35 : 39) * w + x;
      pixels[eye] = colors[12];
      pixels[eye + w] = colors[11];
    }
    pixels[(row ? 14 : 13) * w + (row ? 49 : 48)] = colors[12];
  }
  if (z === 2) {
    const core = (row ? 41 : 55) * w + 52;
    pixels[core - w] = pixels[core + w] = colors[12];
    pixels[core] = colors[9];
  }
  if (z === 0) {
    const iris = (row ? 57 : 51) * w + 50;
    pixels[iris] = pixels[iris + w] = colors[0];
    pixels[iris - 1] = colors[9];
  }
  c.putImageData(image, 0, 0);
  return img;
}
export function prepareLords() {
  const sheet = cutout();
  for (let z = 0; z < 3; z++) lords[z] = [0, 1].map((row) => bossFrame(sheet, z, row));
}

export const hearts = [blue, f, lit].map((col) =>
  art(40, 40, (r, p, h) => {
    p([8,12,14,9,13,3,18,2,21,10,26,3,30,6,26,13,34,17,32,28,21,38,10,32,5,21], k);
    p([8,16,16,11,15,4,17,4,20,13,27,6,28,7,23,15,30,15,32,23,27,31,20,36,11,30], "#74342b");
    p([9,17,16,14,21,18,17,26,20,34,11,28], f);
    p([21,18,28,16,29,21,24,20,20,27], k);
    r(12,17,4,3,b);
    for (const x of [11,25]) {
      r(x,8,7,4,s);
      r(x,8,5,2,b);
    }
    h(18,13,6,6,k);
    r(19,14,4,4,col);
    r(20,19,2,5,col);
    r(22,24,2,5,col);
  }),
);

export const tokens = [blue, f, lit].map((col, i) =>
  art(40, 40, (r, p, h, m) => {
    m(() => {
      p([20, 1, 4, 16, 6, 28, 20, 39], k);
      p([20, 3, 6, 17, 9, 28, 20, 36, 13, 23, 13, 12], d);
      p([20, 5, 8, 18, 11, 25, 12, 13], b);
      for (let j = 0; j <= i; j++) r(5 + j * 3, 8 + j * 4, 2, 5, col);
    });
    h(14, 12, 12, 17, s);
    r(18, 14, 4, 12, col);
    r(16, 18, 8, 4, col);
  }),
);
