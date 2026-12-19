import { art, dust, steel } from "./drawing.js";
import { sprite } from "./sprites.js";
import { amber, gold, ice, ink, red, white } from "../engine/draw.js";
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
      const light = [red, "#92ae8a", gold, ice, red][i];
      if (i === 4) {
        p([6, 35, 52, 10, 57, 15, 12, 39], dust);
        p([40, 14, 54, 4, 73, 3, 88, 14, 90, 25, 78, 38, 81, 22, 72, 13, 61, 12], white);
        p([51, 11, 72, 6, 86, 17, 85, 27, 73, 14, 54, 16], amber);
        for (let j = 0; j < 5; j++) b(14 + j * 6, 31 - j * 3, 4, 4, steel);
        eye(c, 54, 12, 6, red);
        return;
      }
      const end = i === 3 ? 78 : 91;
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
      if (i === 3) {
        k(52, 5, 28, 26, "#28414a");
        for (let j = 0; j < 6; j++) b(55 + j * 4, 7, 2, 22, ice);
        eye(c, 69, 18, 12, ice);
      }
      eye(c, 28, 17, 8, light);
    },
    15,
  );
}
export function prepareWeapons() {
  for (let i = 0; i < 4; i++) guns.push(sprite(7, i % 2, i >> 1, 2, 2, 128, 200));
  guns.push(sickle());
  for (let i = 0; i < 5; i++) arms.push(profile(i));
}
export { arms };
const cartridges = Array.from({ length: 4 }, (_, j) =>
  art(
    36,
    32,
    (b, p, k) => {
      if (!j)
        for (let i of [3, 14, 25]) {
          k(i, 5, 9, 22, "#a34832");
          k(i, 22, 9, 6, amber);
          b(i + 2, 7, 2, 14, red);
        }
      if (j === 1)
        for (let i of [4, 18]) {
          k(i, 6, 13, 24, "#48556a");
          for (let l = 0; l < 3; l++) b(i + 2 + l * 3, 10, 2, 16, ink);
          k(i + 2, 2, 9, 5, amber);
        }
      if (j === 2)
        for (let i of [5, 12, 19, 26]) {
          p([i, 11, i + 2, 0, i + 5, 11], white);
          k(i, 10, 6, 19, ice);
        }
      if (j === 3) {
        k(3, 6, 30, 21, "#342d2e");
        k(7, 2, 22, 28, "#604f44");
        k(10, 6, 16, 20, gold);
        b(16, 9, 4, 14, white);
      }
    },
    4,
  ),
);

export { cartridges, guns };
