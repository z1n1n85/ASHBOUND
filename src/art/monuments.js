import { vigil } from "./vigil.js";
import { wreck } from "./wreck.js";
import { art, black as night, steel, dust } from "./drawing.js";
const cyan = "#76c1cd",
  shade = "#292833",
  ivory = "#eee6cd";
function pedestal(b, p, k) {
  k(4, 86, 88, 10, shade, dust);
  k(10, 82, 76, 8, steel);
  k(17, 77, 62, 8, shade, dust);
  for (let x = 14; x < 86; x += 7) b(x, 90, 3, 3, night);
}
function pool(f) {
  return art(96, 96, (b, p, k, m) => {
    pedestal(b, p, k);
    k(33, 40, 30, 42, shade);
    m(() => {
      p([48, 73, 25, 72, 16, 76, 3, 64, 3, 56, 48, 53], night);
      p([48, 69, 18, 69, 6, 62, 6, 59, 48, 58], steel);
      b(8, 57, 40, 2, cyan);
      for (let i = 0; i < 6; i++) b(10 + i * 6, 61, 3, 4, shade);
      p([48, 56, 36, 55, 41, 34, 28, 29, 23, 20, 48, 16], night);
      p([48, 54, 39, 53, 44, 32, 30, 27, 26, 22, 47, 24], dust);
      b(24, 18, 24, 2, cyan);
      k(42, 7, 6, 12, steel);
      for (let i = 0; i < 4; i++) {
        let x = 25 + i * 4;
        b(x, 21, 2, 36, i % 2 ? steel : cyan);
        b(x, 24 + ((i * 11 + f * 7) % 27), 1, 6, ivory);
        b(x - 4, 56 - ((i + f) % 3), 5, 1, ivory);
      }
      b(17, 69, 2, 11, cyan);
    });
    p([48, 0, 42, 8, 48, 16, 54, 8], cyan);
    b(47, 4, 2, 7, ivory);
    k(40, 61, 16, 24, shade);
    b(47, 64, 2, 14, cyan);
  });
}
const lamp = art(12, 48, (b, p, k) => {
  k(1, 38, 10, 10, steel);
  k(3, 10, 6, 31, shade);
  k(0, 4, 12, 13, steel);
  b(4, 6, 4, 8, cyan);
  b(5, 1, 2, 9, ivory);
});
export const monuments = [], beacon = lamp;
export function prepareMonuments() {
  monuments[0] = [vigil()];
  monuments[1] = [pool(0), pool(1), pool(2), pool(3)];
  monuments[2] = [wreck()];
}
