import { art, black as night, steel, dust, bone } from "./drawing.js";
const cyan = "#76c1cd",
  rust = "#935038",
  shade = "#292833",
  ivory = "#eee6cd";
function pedestal(b, p, k) {
  k(4, 86, 88, 10, shade, dust);
  k(10, 82, 76, 8, steel);
  k(17, 77, 62, 8, shade, dust);
  for (let x = 14; x < 86; x += 7) b(x, 90, 3, 3, night);
}
const vigil = art(96, 96, (b, p, k, m, c) => {
  for (let r of [25, 28]) {
    c.strokeStyle = dust;
    c.beginPath();
    c.arc(48, 34, r, 0, Math.PI * 2);
    c.stroke();
  }
  for (let i = 0; i < 32; i++) {
    const a = (i * Math.PI) / 16;
    b(47 + Math.round(Math.sin(a) * 31), 33 + Math.round(Math.cos(a) * 31), 2, 2, i % 4 ? dust : ivory);
  }
  m((s) => {
    p([48, 11, 39, 19, 38, 28, 30, 34, 25, 48, 30, 52, 21, 80, 48, 81], night);
    p(
      [47, 14, 40, 20, 39, 29, 31, 34, 27, 45, 33, 40, 32, 55, 24, 78, 40, 78, 45, 45, 43, 32, 48, 31],
      s > 0 ? dust : steel,
    );
    p([39, 35, 34, 65, 27, 78, 32, 77, 38, 65, 38, 78, 46, 74, 45, 50], shade);
    p([45, 20, 40, 27, 45, 32, 48, 30, 48, 20], night);
    p([26, 44, 31, 52, 46, 43, 46, 38, 30, 44], night);
    p([29, 45, 32, 49, 44, 43, 44, 40], s > 0 ? bone : dust);
    for (let i = 0; i < 3; i++) b(37 + i * 3, 40 - i, 1, 5, steel);
    b(42, 25, 3, 1, cyan);
  });
  b(47, 1, 2, 75, bone);
  b(46, 8, 1, 57, steel);
  k(39, 35, 18, 5, steel);
  b(46, 35, 4, 4, cyan);
  pedestal(b, p, k);
  k(41, 76, 14, 17, steel);
  b(47, 78, 2, 10, cyan);
  b(44, 82, 8, 2, cyan);
});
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
const wreck = art(96, 72, (b, p, k, m) => {
  for (let j = 0; j < 4; j++) {
    b(7 + j * 3, 8 + j * 4, 2, 46, night);
    k(5 + j * 3, 27 + j * 3, 6, 20, steel);
  }
  for (let i = 0; i < 7; i++) k(4 + 12 * i, 56 + (i % 3) * 3, 15, 10, shade, dust);
  p([5, 53, 10, 26, 24, 18, 51, 24, 72, 52, 66, 63, 15, 61], night);
  p([8, 46, 12, 28, 25, 20, 49, 26, 36, 48], steel);
  p([11, 37, 14, 28, 25, 21, 39, 25, 17, 30], dust);
  for (let i = 0; i < 6; i++) k(15 + i * 4, 36 - i, 5, 15, shade, rust);
  p([40, 40, 49, 16, 58, 8, 75, 12, 88, 29, 81, 48, 63, 56, 51, 50], night);
  p([44, 39, 52, 18, 60, 10, 74, 14, 85, 29, 72, 23, 59, 23], steel);
  p([48, 32, 54, 18, 60, 11, 72, 15, 58, 18], bone);
  p([54, 38, 65, 27, 84, 31, 78, 45, 65, 50], dust);
  k(55, 31, 26, 11, shade);
  b(61, 35, 13, 2, "#ee7934");
  b(66, 34, 4, 3, ivory);
  for (let i = 0; i < 3; i++) b(60 + 5 * i, 44, 3, 8, night);
  for (let i = 0; i < 5; i++) k(38 + i * 5, 42 + i * 3, 10, 9, steel);
  k(55, 55, 31, 11, rust);
  for (let i = 0; i < 4; i++) k(73 + i * 5, 54 + (i % 2) * 4, 6, 13, steel);
});
const lamp = art(12, 48, (b, p, k) => {
  k(1, 38, 10, 10, steel);
  k(3, 10, 6, 31, shade);
  k(0, 4, 12, 13, steel);
  b(4, 6, 4, 8, cyan);
  b(5, 1, 2, 9, ivory);
});
export const monuments = [[vigil], [pool(0), pool(1), pool(2), pool(3)], [wreck]],
  beacon = lamp;
