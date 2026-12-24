import { art, black, steel, dust, bone } from "./drawing.js";

// A brass survey console with an illuminated folding map and a sweeping scan line.
const cyan = "#78c2d1",
  glass = "#121f2b",
  rim = "#354256";
function consoleFrame(scan) {
  return art(
    64,
    84,
    (b, p, k, m) => {
      k(6, 76, 52, 8, steel, dust);
      k(11, 71, 42, 8, dust, bone);
      k(18, 47, 28, 28, steel);
      m(() => {
        p([2, 4, 10, 12, 16, 14, 10, 18, 4, 14], black);
        p([4, 8, 10, 13, 16, 15, 9, 16], dust);
        p([4, 33, 12, 41, 9, 56, 19, 66, 21, 76, 12, 75, 12, 68, 4, 60], black);
        p([6, 43, 9, 44, 7, 56, 15, 66, 16, 73, 14, 73, 13, 67, 5, 57], dust);
        for (let i = 0; i < 5; i++) k(14, 48 + i * 5, 10, 6, steel, dust);
        k(2, 18, 10, 22, steel);
        b(5, 22, 2, 12, cyan);
        k(12, 5, 5, 13, dust);
        b(14, 2, 1, 6, bone);
      });
      k(23, 3, 18, 11, steel, dust);
      b(28, 6, 8, 2, cyan);
      k(6, 10, 52, 38, dust, bone);
      k(9, 13, 46, 31, rim);
      b(11, 15, 41, 26, glass);
      for (let i = 12; i < 52; i += 5) b(i, 15, 1, 25, rim);
      for (let i = 16; i < 41; i += 5) b(11, i, 41, 1, rim);
      for (const [x, y, w, h] of [
        [15, 19, 8, 7],
        [20, 23, 11, 2],
        [29, 23, 2, 12],
        [23, 33, 16, 2],
        [34, 29, 6, 7],
        [37, 25, 2, 8],
        [37, 25, 9, 2],
        [42, 18, 6, 9],
        [17, 31, 7, 6],
      ]) {
        b(x, y, w, h, cyan);
      }
      b(17, 21, 4, 3, glass);
      b(19, 33, 3, 2, glass);
      b(12, 16 + scan * 4, 39, 1, "#e8ffff99");
      p([28, 28, 33, 17, 37, 28, 33, 26], bone);
      k(9, 44, 46, 11, steel);
      for (let j = 0; j < 4; j++) b(14 + 4 * j, 48, 2, 3, j === scan % 4 ? cyan : dust);
      k(38, 46, 11, 7, black);
      b(41, 48, 5, 2, "#f8ae42");
      k(24, 54, 16, 20, black, dust);
      for (let j = 0; j < 4; j++) b(27, 58 + 3 * j, 9, 1, steel);
      b(31, 56, 1, 14, cyan);
    },
    7,
  );
}
export const cartograph = Array.from({ length: 6 }, (_, i) => consoleFrame(i));
