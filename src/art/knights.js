import { atlases } from "./assets.js";
import { art, dust, steel } from "./drawing.js";
import { wardens } from "../data/merchants.js";
import { gunCol } from "../data/weapons.js";
import { canvas } from "../engine/canvas.js";
import { amber, gold, ice, milk, white } from "../engine/draw.js";
import { palette } from "../engine/palette.js";

const portraits = [],
  knightIcons = [],
  arms = [];
function prepareKnights() {
  for (let z = 0; z < 3; z++) {
    let pic = canvas(175, 267),
      ctx = pic.getContext("2d"),
      src = atlases[4],
      col = [1, 0, 2][z];
    ctx.imageSmoothingQuality = "medium";
    ctx.drawImage(src, (col * src.width) / 3 + 5, 0, src.width / 3 - 10, src.height, 0, 0, 175, 267);
    portraits.push(pic);
    let emblem = art(
      74,
      114,
      (b, path, k, m, c) => {
        const P = (i) => palette[i],
          dark = P(0),
          steel = P(4),
          glint = P(6),
          tone = wardens[z].tone,
          fold = P([27, 22, 10][z]),
          cloth = P([28, 23, 12][z]),
          rim = P([29, 25, 14][z]);
        // Cloak, plated boots and a tarnished stole.
        m(() => {
          k(21, 92, 11, 18, steel);
          b(19, 108, 14, 5, dark);
          b(20, 108, 9, 2, glint);
          path(
            [36, 24, 19, 29, 12, 39, 14, 63, 5, 104, 11, 101, 15, 106, 23, 102, 29, 106, 37, 101],
            dark,
          );
          path([15, 55, 18, 61, 9, 99, 15, 95, 21, 71, 16, 101, 27, 83, 29, 54], P(2));
          path([23, 65, 21, 99, 26, 93, 30, 72, 30, 100, 34, 101, 36, 68], fold);
          path([30, 97, 32, 73, 32, 96], cloth);
          path([18, 30, 11, 37, 9, 48, 13, 51, 27, 47, 32, 34], P(3));
          path([12, 38, 19, 30, 25, 34, 13, 40], glint);
          path([10, 42, 18, 39, 25, 40, 11, 45], steel);
          b(13, 46, 2, 2, rim);
          for (let i = 0; i < 5; i++) {
            b(14 + i, 50 + i * 3, 9, 2, steel);
            b(16 + i, 50 + i * 3, 3, 1, glint);
          }
        });
        path([24, 32, 46, 31, 53, 42, 45, 63, 25, 63, 20, 45], P(1));
        path([24, 39, 35, 46, 37, 59, 27, 54], P(3));
        path([25, 42, 35, 47, 34, 49], glint);
        path([41, 46, 47, 40, 43, 56, 38, 60], steel);
        for (let i = 0; i < 6; i++) b(24 + i * 4, 61, 3, 5, i % 2 ? P(10) : P(12));
        k(32, 59, 9, 8, fold, rim);
        b(35, 61, 2, 4, tone);
        // Helmet and a narrow, powered visor.
        path([22, 27, 24, 9, 30, 4, 43, 4, 50, 9, 51, 27, 38, 36], dark);
        path([24, 16, 25, 9, 32, 4, 43, 5, 49, 10, 49, 15], z === 1 ? P(3) : glint);
        path([24, 14, 27, 8, 34, 5, 39, 6, 30, 9, 28, 14], z === 1 ? P(5) : P(19));
        b(32, 6, 6, 1, rim);
        if (z === 1) {
          for (let x of [30, 40]) {
            b(x - 1, 16, 6, 6, fold);
            b(x, 17, 4, 4, tone);
            b(x, 17, 2, 2, P(15));
          }
          path([47, 16, 49, 17, 49, 26, 39, 32, 45, 24], P(3));
          for (let x = 28; x < 46; x += 4) b(x, 24, 1, 3, steel);
        } else if (z === 0) {
          path([25, 17, 45, 19, 45, 26, 34, 32, 20, 31], glint);
          path([25, 18, 35, 20, 20, 31], P(19));
          for (let x = 28; x < 45; x += 4) for (let y of [20, 24]) b(x, y, 2, 2, dark);
          path([13, 15, 26, 12, 44, 12, 58, 16, 50, 17, 27, 16], steel);
          b(24, 16, 20, 1, tone);
        } else {
          path([12, 15, 23, 11, 28, 6, 37, 1, 44, 4, 51, 11, 61, 15, 52, 17, 24, 17], cloth);
          path([13, 15, 36, 3, 26, 13, 56, 15], rim);
          b(31, 19, 11, 2, gold);
          b(32, 19, 7, 1, milk);
        }
        path([22, 24, 29, 30, 44, 29, 49, 24, 56, 31, 49, 39, 37, 43, 18, 34], fold);
        path([22, 25, 31, 31, 46, 30, 52, 27, 48, 34, 37, 36, 24, 31], cloth);
        path([25, 33, 38, 38, 46, 36, 38, 40], cloth);
        path([44, 37, 51, 34, 49, 69, 55, 78, 50, 75, 47, 83, 43, 60], fold);
        b(46, 45, 2, 27, cloth);
        // Reliquary staff, wire and gauntlet.
        b(57, 18, 4, 92, dark);
        b(58, 19, 1, 90, P(12));
        for (let y of [29, 45, 81, 101]) b(57, y, 4, 2, P(14));
        if (z === 1) {
          k(55, 7, 9, 13, fold, amber);
          b(58, 11, 3, 5, dark);
          b(61, 23, 6, 3, amber);
          b(65, 23, 2, 6, amber);
        } else {
          path([59, 5, 65, 13, 59, 23, 53, 13], P(11));
          path([59, 8, 62, 13, 59, 18, 56, 13], tone);
        }
        k(53, 50, 9, 12, P(3), glint);
        for (let y of [50, 53, 56, 59]) {
          b(56, y, 7, 2, steel);
          b(56, y, 3, 1, P(18));
        }
        path([16, 51, 26, 54, 34, 49, 36, 54, 25, 64, 15, 60], dark);
        for (let i = 0; i < 5; i++) {
          b(17 + 3 * i, 54 - i, 3, 6, steel);
          b(17 + 3 * i, 54 - i, 2, 2, glint);
        }
        k(30, 48, 8, 7, P(11), P(13));
        b(33, 50, 3, 3, tone);
      },
      13,
    );
    knightIcons.push(emblem);
  }
  for (let i = 0; i < 5; i++)
    arms.push(
      art(
        80,
        34,
        (b, path, k) => {
          if (i === 4) {
            path([16, 31, 43, 8, 47, 12, 22, 32], amber);
            path([36, 8, 52, 1, 67, 6, 73, 17, 63, 29, 65, 16, 57, 10, 48, 11], white);
            b(36, 5, 10, 10, dust);
            return;
          }
          let t = gunCol[i];
          k(2, 12, 20, 11, dust);
          k(17, 9, 32, 12, steel);
          k(42, 10, 36, 6, "#637287");
          k(73, 9, 5, 9, dust);
          k(20, 19, 8, 10, dust);
          if (i === 0) k(42, 16, 28, 5, dust);
          if (i === 1) {
            k(34, 20, 9, 11, steel);
            k(27, 6, 12, 4, dust);
          }
          if (i === 2) {
            k(22, 4, 25, 5, steel);
            b(45, 5, 3, 3, ice);
            b(46, 12, 31, 2, ice);
          }
          if (i === 3) {
            k(33, 4, 23, 22, "#604f44");
            k(37, 8, 15, 14, ice);
          }
          for (let j = 0; j < 3; j++) b(24 + j * 4, 11, 2, 7, t);
        },
        6,
      ),
    );
}

export { arms, knightIcons, portraits, prepareKnights };
