import { art, dust, steel } from "./drawing.js";
import { sprite } from "./sprites.js";
import { fistSheet } from "../../engine/assets/images.js";
import { canvas } from "../../engine/rendering/canvas.js";
import { amber, gold, ice, ink, red, white } from "../../engine/rendering/draw.js";
const guns = [],
  arms = [];
function eye(c, x, y, size, color) {
  for (const [a, b, t] of [
    [1.4, 1.1, ink],
    [1.2, 0.92, amber],
    [1, 0.8, "#492727"],
    [0.8, 0.65, color],
    [0.16, 0.65, ink],
    [0.08, 0.27, white],
  ]) {
    c.fillStyle = t;
    c.beginPath();
    c.ellipse(x, y, a * size, b * size, 0, 0, 2 * Math.PI);
    c.fill();
  }
}
function sickle() {
  return art(
    224,
    128,
    (b, p, k, m, c) => {
      for (let j = 0; j < 14; j++) {
        const x = 150 + j * 3,
          y = 46 + j * 6;
        k(x, y, 18, 10, j % 3 ? steel : "#74342b", dust);
        b(x + 3, y + 1, 3, 4, amber);
      }
      p(
        [
          61, 55, 80, 22, 112, 5, 148, 4, 172, 18, 181, 41, 169, 61, 147, 51, 149, 35, 131, 23, 106, 22,
          82, 32,
        ],
        ink,
      );
      p(
        [
          63, 53, 82, 22, 113, 6, 147, 6, 169, 19, 177, 40, 168, 50, 154, 42, 146, 26, 130, 19, 108, 18,
          82, 31,
        ],
        dust,
      );
      p([63, 53, 83, 23, 115, 7, 146, 7, 163, 17, 134, 12, 105, 14, 80, 30], white);
      for (let i = 0; i < 8; i++) {
        let x = 96 + i * 8,
          y = 16 + Math.floor((i - 3) ** 2 * 0.67);
        p([x, y, x + 8, y + 1, x + 1, y + 11], amber);
        b(x, y, 4, 2, white);
      }
      for (let i = 0; i < 6; i++) p([145 + i * 5, 35, 154 + i * 5, 35, 169 + i * 5, 12 + i * 4], steel);
      eye(c, 161, 42, 13, red);
      for (let j = 0; j < 4; j++) k(168 + j * 3, 87 + j * 9, 33, 12, "#342d2e", dust);
    },
    17,
  );
}
function profile(i) {
  return art(
    96,
    40,
    (b, p, k, m, c) => {
      const light = [red, "#92ae8a", gold, red][i];
      if (i === 3) {
        p([6, 35, 52, 10, 57, 15, 12, 39], dust);
        p([40, 14, 54, 4, 73, 3, 88, 14, 90, 25, 78, 38, 81, 22, 72, 13, 61, 12], white);
        p([51, 11, 72, 6, 86, 17, 85, 27, 73, 14, 54, 16], amber);
        for (let j = 0; j < 5; j++) b(14 + j * 6, 31 - j * 3, 4, 4, steel);
        eye(c, 54, 12, 6, red);
        return;
      }
      const end = 91;
      k(4, 17, 27, 12, "#493e39", dust);
      k(21, 11, end - 22, 13, steel, dust);
      k(27, 20, 11, 16, "#604f44", amber);
      k(42, 13, end - 40, 5, ink);
      if (!i) {
        k(55, 20, 38, 7, "#604f44");
        p([27, 15, 9, 7, 5, 1, 16, 5, 37, 8], red);
      }
      if (i === 1) {
        p([43, 20, 55, 20, 60, 35, 54, 39, 46, 34], steel);
        k(31, 4, 21, 9, steel);
        b(44, 6, 5, 3, light);
      }
      if (i === 2) {
        p([57, 12, 95, 16, 57, 19], white);
        k(37, 6, 21, 7, dust);
      }
      for (let j = 0; j < 6; j++) {
        const x = 30 + j * 6,
          y = 11 + Math.abs(3 - j);
        p([x, y, x + 2, y - 7, x + 7, y + 6, x + 2, y + 16, x + 3, y + 5], j % 2 ? dust : amber);
        b(x + 2, y, 2, 6, white);
      }
      eye(c, 28, 17, 8, light);
    },
    15,
  );
}
export function prepareWeapons() {
  for (let i = 0; i < 3; i++) guns.push(sprite(7, i % 2, i >> 1, 2, 2, 128, 200));
  for (let frame = 0; frame < 6; frame++) {
    const image = canvas(224, 128), ctx = image.getContext("2d");
    ctx.imageSmoothingEnabled = false;
    const pose = frame < 3 ? 0 : 1, col = frame % 3;
    ctx.drawImage(fistSheet, (col * 2 + pose) * 112, pose * 112, 112, 112, 0, 16, 112, 112);
    ctx.drawImage(fistSheet, (col * 2 + 1 - pose) * 112, pose * 112, 112, 112, 112, 16, 112, 112);
    guns.push(image);
  }
  for (let i = 0; i < 3; i++) cartridges.push(sprite(8, i, 3, 4, 4, 58));
  for (let i = 0; i < 3; i++) arms.push(profile(i));
  arms.push(guns[3]);
}
export { arms };
const cartridges = [];
export { cartridges, guns };
