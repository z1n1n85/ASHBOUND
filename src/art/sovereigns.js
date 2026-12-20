import { art, black as k, bone as b, dust as d, steel as s, fire as f, lit } from "./drawing.js";
import { sprite } from "./sprites.js";

const blue = "#6fc1ce";
export const lords = [];
// The atlas has neutral matte left between the lower wing blades.
// Remove it and ink exposed edges once, before the first frame.
function bossFrame(z, row, cuts) {
  const img = sprite(11, z, row, 3, 2, 160, undefined, cuts);
  const c = img.getContext("2d"),
    w = img.width;
  const data = c.getImageData(0, 0, w, img.height),
    p = data.data;
  for (let i = 0; i < p.length; i += 4) {
    if (!p[i + 3]) continue;
    const r = p[i],
      g = p[i + 1],
      b = p[i + 2];
    if (z === 2 && i > 4 * w * 82 && r > 138 && Math.abs(r - b) < 16 && Math.abs(r - g) < 12)
      p[i + 3] = 0;
    if (z === 0 && g > r + 15 && b > r + 14) p.set([r, g * 1.65, b * 1.7], i);
    if (z === 1 && r > 90 && r > 1.8 * g && g < 105) p.set([r * 1.55, g * 1.2, b], i);
  }
  // Alpha 254 distinguishes the outline from the source so it cannot spread.
  const stride = w * 4;
  for (let i = stride + 4; i < p.length - stride - 4; i += 4) {
    if (p[i + 3]) continue;
    if (p[i - 1] === 255 || p[i + 7] === 255 || p[i - stride + 3] === 255 || p[i + stride + 3] === 255)
      p.set([10, 11, 16, 254], i);
  }
  c.putImageData(data, 0, 0);
  // Keep the eye lights visible when the sprite is sampled at a distance.
  if (z === 1) {
    c.fillStyle = f;
    for (const x of row ? [78, 89] : [75, 87]) c.fillRect(x, row ? 59 : 65, 2, 2);
    c.fillStyle = lit;
    c.fillRect(row ? 81 : 79, row ? 24 : 22, 3, 1);
  }
  if (z === 0) {
    c.fillStyle = k;
    c.fillRect(row ? 83 : 84, row ? 94 : 84, 2, 4);
    c.fillStyle = lit;
    c.fillRect(row ? 82 : 83, row ? 94 : 84, 2, 1);
  }
  return img;
}
export function prepareLords() {
  // The spread wings extend a little past the last third of the atlas.
  const cuts = [0, 512, 1000, 1536];
  for (let z = 0; z < 3; z++) {
    lords[z] = [0, 1].map((row) => bossFrame(z, row, cuts));
  }
}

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
