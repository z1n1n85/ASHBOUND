import { art, black, steel, dust, bone, fire } from "./drawing.js";

export const satchel = art(46, 50, (b, p, k, m) => {
  k(10, 11, 26, 10, dust);
  k(6, 16, 34, 32, steel);
  m(() => {
    k(1, 23, 11, 22, dust);
    k(12, 17, 6, 30, steel);
    b(14, 22, 2, 17, bone);
  });
  k(16, 25, 14, 13, black);
  b(22, 27, 2, 9, fire);
  b(19, 30, 8, 2, fire);
  b(22, 0, 2, 16, fire);
  b(18, 4, 10, 2, bone);
});

export const echo = [0, 1].map((t) =>
  art(52, 76, (b, p, k, m) => {
    m((side) => {
      k(7, 14, 15, 34, steel);
      k(10, 9, 6, 23, dust);
      p([26, 23, 9, 29, 1, 55, 6, 57, 15, 40, 9, 65, 21, 59, 26, 66], black);
      p([24, 26, 11, 31, 7, 43, 14, 37, 13, 54, 23, 39], steel);
      k(7, 28, 12, 10, dust);
      k(15 + (t ? side * 2 : 0), 57, 8, 16, steel);
      for (let i = 0; i < 4; i++) b(16 + i, 38 + i * 4, 5, 1, dust);
    });
    p([26, 1, 13, 16, 14, 30, 26, 35, 39, 30, 38, 16], black);
    p([26, 3, 14, 17, 23, 12, 36, 16], dust);
    b(20, 18, 12, 2, fire);
    b(24, 18, 4, 1, bone);
    k(16, 31 + t, 30, 10, steel);
    k(34, 30 + t, 11, 12, dust);
    b(37, 34 + t, 5, 5, black);
  }),
);
