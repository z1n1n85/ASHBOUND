import { art, black as k, bone as b, dust as d, steel as s, fire as f, lit } from "./drawing.js";
const dark = "#251e2b",
  blue = "#6fc1ce",
  red = "#992e20",
  white = "#eae2ca";
function lord(z, t) {
  return art(
    112,
    104,
    (r, p, h, m, c) => {
      const light = z === 0 ? blue : z === 1 ? f : lit;
      const offset = t ? 2 : 0;
      c.fillStyle = "#100e1599";
      c.beginPath();
      c.ellipse(56, 99, 36, 4, 0, 0, Math.PI * 2);
      c.fill();
      if (z !== 1) {
        c.strokeStyle = z ? b : s;
        for (const rad of [21, 24]) {
          c.beginPath();
          c.arc(56, 30, rad, 0, Math.PI * 2);
          c.stroke();
        }
        if (z === 2) {
          c.fillStyle = k;
          c.fill();
          for (let i = 0; i < 24; i++) {
            let a = (i * Math.PI) / 12;
            r(Math.round(55 + 26 * Math.cos(a)), Math.round(30 + 26 * Math.sin(a)), 2, 2, f);
          }
        }
      }
      m((side) => {
        if (z === 0) {
          for (let j = 0; j < 6; j++) {
            const x = 19 + j * 5;
            p([48, 38, x + 3, 57, x - offset, 84, x - 7, 97, x + 5, 93, x + 11, 72, 56, 62], k);
            p(
              [47, 40, x + 6, 59, x - offset + 1, 85, x - 4, 94, x + 3, 90, x + 11, 66],
              j % 2 ? s : dark,
            );
            for (let i = 0; i < 5; i++) r(x + 3 - (i >> 1), 64 + i * 5, 4, 1, i % 3 ? d : blue);
          }
          p([56, 33, 35, 26, 27, 42, 37, 48, 31, 86, 22, 101, 56, 92], k);
          p([54, 45, 39, 42, 41, 70, 29, 97, 46, 87, 56, 96], side === 1 ? s : dark);
          for (let j = 0; j < 4; j++) p([43 + j * 3, 59, 32 + j * 5, 93, 40 + j * 4, 84], k);
          h(32, 32, 14, 18, s);
          r(36, 37, 2, 9, blue);
        } else if (z === 1) {
          for (let i = 0; i < 3; i++) {
            const x = 9 + i * 12,
              y = 62 + i * 6,
              u = x + (t ? 1 : -1) * side * (i % 2 ? 3 : -3);
            p(
              [
                52,
                55,
                x + 2,
                y - 6,
                x - 3,
                y + 1,
                u + 4,
                94,
                u - 2,
                100,
                u + 12,
                100,
                x + 8,
                y + 7,
                53,
                74,
              ],
              k,
            );
            p([48, 59, x + 4, y - 4, x, y, u + 6, 91, x + 5, y + 4, 50, 68], s);
            h(x - 3, y - 5, 12, 12, d);
            r(x, y, 5, 2, f);
            h(u + 2, 89, 8, 7, s);
          }
          p([56, 43, 33, 46, 26, 63, 38, 77, 56, 94], k);
          for (let i = 0; i < 4; i++) h(32 + i * 4, 51 + i * 5, 10, 12, side === 1 ? d : s);
          p([56, 47, 45, 47, 38, 39, 42, 63, 48, 78, 56, 84], s);
          p([56, 51, 48, 50, 45, 62, 54, 76, 56, 80], k);
          r(46, 58, 8, 3, f);
          r(49, 58, 3, 1, lit);
          r(54, 75, 2, 6, d);
        } else {
          for (let j = 0; j < 8; j++) {
            const x = 2 + j * 4,
              y = 4 + j * 10 + offset * 3;
            p([50, 42, x, y, x + 2, y + 16, 44, 59], k);
            p([47, 44, x + 3, y + 4, x + 5, y + 14, 43, 55], j % 2 ? d : s);
            p([47, 43, x + 3, y + 4, x + 6, y + 10], b);
            r(x + 7, y + 9, 4, 2, red);
          }
          for (let j = 0; j < 3; j++) {
            p([46 + j * 4, 50, 42 + j * 6, 84, 38 + j * 7, 98 - offset, 50 + j * 3, 80, 54, 61], k);
            r(45 + 4 * j, 68, 2, 12, d);
          }
        }
      });
      c.translate(0, offset);
      m((side) => {
        p([56, 31, 40, 25, 32, 30, 36, 41, 43, 42, 46, 57, 56, 64], k);
        p([56, 34, 41, 27, 35, 32, 42, 38, 50, 39, 56, 49], side === 1 ? d : s);
        p([36, 32, 42, 28, 47, 32], b);
        for (let i = 0; i < 5; i++) {
          p([55, 41 + i * 4, 44 + i, 37 + i * 4, 47 + i, 41 + i * 4, 56, 44 + i * 4], z === 2 ? b : s);
          r(49 + i, 41 + i * 4, 3, 1, z === 2 ? red : d);
        }
        p([56, 6, 46, 17, 48, 29, 56, 37], k);
        p([56, 10, 48, 18, 49, 22, 56, 20], side === 1 ? b : d);
        p([48, 23, 51, 31, 55, 33, 53, 25], side === 1 ? d : s);
        if (z === 0) p([45, 20, 43, 0, 50, 10, 56, 1, 56, 18], side === 1 ? d : s);
        if (z === 1) p([46, 20, 36, 12, 43, 24, 49, 26], d);
        r(49, 22, 6, t ? 3 : 2, light);
        r(50, 22, 2, 1, white);
      });
      h(53, 42, 6, 12, d);
      r(55, 44, 2, 7, light);
      if (z !== 2) {
        const x = z ? 25 : 82;
        r(x - 1, 15, 4, 79, k);
        r(x, 18, 1, 75, d);
        p([x + 1, 0, x - 6, 21, x + 1, 17, x + 8, 21], b);
        p([x + 1, 0, x + 1, 17, x + 8, 21], s);
        h(x - 4, 38, 11, 9, s);
        r(x - 2, 40, 6, 2, light);
        if (z) p([x - 1, 17, 5, 22, 15, 24, 0, 37 + offset, x - 1, 30], red);
        else for (let j = 0; j < 4; j++) h(78, 57 + 6 * j, 10, 7, steelColor(j));
      }
    },
    18,
  );
}
function steelColor(j) {
  return j % 2 ? s : d;
}
export const lords = [0, 1, 2].map((z) => [lord(z, 0), lord(z, 1)]);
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
