import { art, black, bone, steel, dust } from "./drawing.js";
export const cable = art(36, 76, (b, p, k, m) => {
  m(() => {
    p([1, 76, 6, 68, 11, 67, 13, 28, 18, 14, 18, 76], black);
    k(7, 61, 11, 11, steel);
    k(12, 27, 6, 38, dust);
    p([17, 4, 3, 14, 4, 24, 10, 31, 18, 26], black);
    p([17, 7, 5, 15, 7, 24, 12, 25, 9, 16], bone);
    b(15, 35, 2, 18, "#70c6cb");
  });
  k(12, 14, 12, 11, steel);
  b(15, 16, 6, 5, "#85e3eb");
  b(17, 0, 2, 14, bone);
});
