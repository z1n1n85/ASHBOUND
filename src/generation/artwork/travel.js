import { art, black, dust, steel } from "./drawing.js";
import { blooms } from "./objects.js";
import { gold, ice, ink } from "../../engine/rendering/draw.js";
import { TAU, cos, floor } from "../../shared/math.js";
import { rng } from "../../shared/random.js";

const rock = art(
  224,
  460,
  (b, p, k, m, c) => {
    let R = rng(731),
      n = (l) => floor(R() * l);
    b(0, 0, 224, 460, "#080e1a");
    for (let x = -15; x < 224; x += 24 + n(20))
      for (let y = -30; y < 460; y += 28 + n(28)) {
        let w = 32 + n(14),
          h = 40 + n(35),
          a = x + n(9),
          v = y + n(10);
        p(
          [
            a - 6,
            v + 7,
            a + w / 2,
            v - 5,
            a + w,
            v + 5,
            a + w - 4,
            v + h - 8,
            a + 8,
            v + h,
            a - 3,
            v + h - 13,
          ],
          ["#243049", "#1a2636", "#303c49", "#2a3346"][n(4)],
        );
        p([a + 1, v + 6, a + w / 2, v - 5, a + w, v + 5, a + 13, v + 8, a - 4, v + 21], "#526368");
        p([a + w, v + 5, a + w - 3, v + h, a + 12, v + h, a + w - 11, v + 20], "#121a29");
        for (let j = 0; j < 13; j++) b(a + n(w), v + n(h), 1 + n(3), 2 + n(14), "#0c182938");
        if (R() > 0.39) {
          for (let j = 0; j < 17; j++) {
            let i = a + n(w);
            b(i, v + n(5), 1 + n(4), 2 + n(10), "#284531");
            b(i, v + n(5), 4, 2, ["#6d9d49", "#4c7f54", "#91ba62"][n(3)]);
          }
          if (R() > 0.55) c.drawImage(blooms[n(2)], a, v - 21, 23, 26);
        }
      }
    for (let x of [7, 20, 36, 187, 208])
      for (let i = 0; i < 460; i++) {
        let u = x + 6 * cos(i * 0.043 + x);
        b(u, i, 3, 1, "#0b2021");
        if (i % 6 === 0) b(u - n(7), i, n(9) + 4, 3, "#3c704c");
      }
  },
  22,
);
const climber = art(
  68,
  86,
  (b, p, k, m, c) => {
    m(() => {
      k(16, 54, 18, 24, "#243553");
      k(13, 73, 18, 11, "#111a24");
      b(16, 76, 10, 2, dust);
      k(6, 23, 12, 30, "#304743");
      k(4, 17, 11, 12, "#191a23");
      b(7, 26, 6, 2, gold);
    });
    p([18, 30, 18, 13, 26, 4, 43, 4, 52, 15, 51, 33, 60, 55, 10, 55], "#121727");
    p([18, 27, 20, 14, 30, 6, 43, 6, 47, 14, 49, 32, 55, 48, 13, 51], "#5b8047");
    p([19, 25, 29, 8, 41, 9, 36, 14], "#8bb757");
    p([18, 21, 50, 24, 58, 32, 21, 37, 2, 47, 9, 37, 2, 35], "#be3f19");
    b(15, 26, 36, 3, "#ff9340");
    for (let i = 0; i < 3; i++) {
      k(14, 32 + i * 11, 41, 12, "#263455", "#93a1ac");
      b(27, 36 + i * 11, 12, 3, black);
      b(44, 37 + i * 11, 6, 2, ice);
    }
    for (let x of [19, 39]) {
      b(x, 31, 4, 35, "#c5812c");
      b(x, 32, 1, 29, gold);
      k(x - 1, 46, 7, 8, steel);
    }
  },
  17,
);

const consoleArt = art(
  58,
  92,
  (b, p, k, m, c) => {
    k(13, 22, 32, 66, "#2b3050", "#9498bf");
    k(4, 84, 50, 8, steel);
    k(7, 10, 44, 44, "#414a64", "#aac2ce");
    k(11, 14, 36, 36, "#0b1423");
    for (let i = 0; i < 3; i++) {
      b(19, 59 + i * 6, 20, 3, ice);
    }
    m(() => {
      b(8, 21, 2, 20, gold);
      b(18, 61, 2, 18, "#484974");
    });
    for (let i = 0; i < 4; i++) {
      c.fillStyle = [gold, ink, "#9ad153", "#cfff8e"][i];
      c.beginPath();
      c.arc(29, 32, 14 - i * 2, 0, TAU);
      c.fill();
    }
    p([24, 32, 29, 26, 34, 32], ink);
    p([24, 34, 29, 39, 34, 34], ink);
  },
  15,
);

export { climber, consoleArt, rock };
