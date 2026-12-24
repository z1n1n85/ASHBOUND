import { prepareMonuments } from "./monuments.js";
import { prepareLords } from "./sovereigns.js";
import { prepareWeapons } from "./weapons.js";
import { atlases } from "../../engine/assets/images.js";
import { prepareKnights } from "./knights.js";
import { lootArt } from "./objects.js";
import { canvas } from "../../engine/rendering/canvas.js";
import { floor, max, min, round } from "../../shared/math.js";
import { preparePalette } from "../../engine/rendering/palette.js";
import { buildWordmark } from "../../ui/screens/menu.js";

const cargoArt = [],
  beings = [],
  tileset = [];
function extract(sheet, index, rows, size, solid = false) {
  const source = atlases[sheet],
    w = source.width / 4,
    h = source.height / rows;
  let X = round(w * (index % 4)),
    Y = round(h * floor(index / 4)),
    W = round(w * ((index % 4) + 1)) - X,
    H = round(h * (floor(index / 4) + 1)) - Y;
  if (!solid) {
    let tmp = canvas(W, H),
      ctx = tmp.getContext("2d");
    ctx.drawImage(source, -X, -Y);
    let u = ctx.getImageData(0, 0, W, H).data,
      x1 = W,
      x2 = 0,
      y1 = H,
      y2 = 0;
    for (let y = 0; y < H; y++)
      for (let x = 0; x < W; x++)
        if (u[4 * (y * W + x) + 3] > 178) {
          x1 = min(x1, x);
          x2 = max(x2, x);
          y1 = min(y1, y);
          y2 = max(y2, y);
        }
    X += x1;
    Y += y1;
    W = x2 - x1 + 1;
    H = y2 - y1 + 1;
  } else {
    X += 4;
    Y += 4;
    W -= 8;
    H -= 8;
  }
  let a = canvas(solid ? size : round((size * W) / H), size),
    c = a.getContext("2d", { willReadFrequently: true });
  c.imageSmoothingQuality = "high";
  c.drawImage(source, X, Y, W, H, 0, 0, a.width, a.height);
  let image = c.getImageData(0, 0, a.width, a.height),
    u = image.data;
  for (let j = 0; j < u.length; j += 4) {
    u[j + 3] = u[j + 3] > 123 ? 255 : 0;
    for (let k = 0; k < 3; k++) u[j + k] = solid ? u[j + k] * 0.89 + 9 : u[j + k] * 1.1 + 3;
    if (sheet === 0 && index % 4 === 1) {
      u[j] = u[j] * 0.99 + 5;
      u[j + 1] = u[j + 1] * 1.11 + 10;
      u[j + 2] = u[j + 2] * 1.28 + 16;
    }
    if (sheet === 0 && index % 4 === 3) {
      u[j] += 12;
      u[j + 1] += 10;
      u[j + 2] += 9;
    }
    if (!solid && u[j] > 128 && u[j] > u[j + 1] * 2.1) u[j] = min(255, u[j] * 1.3);
  }
  c.putImageData(image, 0, 0);
  return a;
}
function loadArt() {
  preparePalette();
  prepareMonuments(extract);
  prepareKnights();
  prepareWeapons();
  prepareLords();
  buildWordmark();
  for (let j = 0; j < 8; j++)
    beings[j] = extract(0, (j >> 1) + 4 * (j & 1), 2, [96, 104, 116, 150][j >> 1]);
  for (let j = 0; j < 8; j++)
    beings[8 + j] = extract(3, (j >> 1) + 4 * (j & 1), 2, [84, 110, 96, 138][j >> 1]);
  for (let j = 0; j < 16; j++) {
    // Bastion is already a standalone pickup at its native 88-pixel height.
    if (j === 14) cargoArt[j] = atlases[10];
    else if (j < 15) cargoArt[j] = j < 12 ? extract(8, j, 4, 96) : extract(1, j, 4, 88);
    if (j < 12) {
      let a = cargoArt[j],
        c = a.getContext("2d"),
        img = c.getImageData(0, 0, a.width, a.height),
        px = img.data;
      let bronze = [
        [10, 10, 13],
        [26, 24, 25],
        [54, 46, 44],
        [77, 66, 58],
        [110, 92, 73],
        [146, 124, 97],
        [185, 161, 122],
        [214, 194, 159],
        [240, 228, 201],
      ];
      for (let k = 0; k < px.length; k += 4) {
        let value = round((0.32 * px[k] + 0.52 * px[k + 1] + 0.16 * px[k + 2]) / 30);
        const tone = bronze[min(value, 8)];
        for (let b = 0; b < 3; b++) px[k + b] = px[k + b] * 0.38 + tone[b] * 0.62;
      }
      c.putImageData(img, 0, 0);
    }
    let tile = extract(2, j, 4, 64, true);
    tileset[j] = new Uint32Array(tile.getContext("2d").getImageData(0, 0, 64, 64).data.buffer);
  }
  for (let j = 0; j < 3; j++) lootArt[j] = cargoArt[12 + j];
}

export { beings, cargoArt, loadArt, tileset };
