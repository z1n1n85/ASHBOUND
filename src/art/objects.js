import { art, black, dust, lit, steel } from "./drawing.js";
import { gold, ice, white } from "../engine/draw.js";
import { TAU, floor } from "../engine/math.js";
import { rng } from "../engine/random.js";
import { seal } from "../ui/frames.js";

const lootArt = [];
const beacons = [gold, ice, "#738189"].map((t, i) =>
  art(64, 82, (b, p, k, m, c) => {
    k(2, 72, 60, 10, steel);
    k(8, 12, 48, 64, "#403e3b");
    k(11, 20, 42, 34, black);
    k(16, 25, 32, 24, t);
    b(18, 27, 27, 18, "#132023");
    b(20, 43, 22, 1, t);
    k(12, 50, 40, 8, steel);
    for (let j = 0; j < 7; j++) b(15 + j * 5, 52, 3, 2, t);
    for (let j = 0; j < 3; j++) b(18, 60 + j * 4, 28, 2, black);
    m(() => {
      k(5, 15, 7, 56, dust);
      b(7, 22, 2, 36, t);
      k(11, 6, 7, 16, steel);
      b(13, 5, 3, 8, t);
      b(15, 16, 17, 2, t);
    });
    if (i === 0) {
      b(27, 30, 10, 10, t);
      b(31, 30, 2, 5, black);
    } else if (i === 1) {
      b(30, 29, 4, 7, t);
      p([24, 34, 40, 34, 32, 41], t);
    } else b(26, 34, 12, 2, t);
  }),
);
const orb = art(32, 32, (b, p, k, m, c) => {
  for (let i = 15; i > 0; i--) {
    c.fillStyle = i > 10 ? "#dc2d0f" : i > 6 ? "#ff921f" : "#fffdb0";
    c.beginPath();
    c.arc(16, 16, i, 0, TAU);
    c.fill();
  }
});

const blooms = Array.from({ length: 2 }, (_, j) =>
  art(
    48,
    64,
    (b, p, k, m, c) => {
      let color = j ? "#cb89ff" : "#8de367";
      for (let i = 0; i < 4; i++) {
        let x = 8 + i * 10,
          h = [25, 49, 32, 17][i];
        p([x, 63, x + 3, 64, x + 6, 64 - h, x, 64 - h + 3], "#487261");
        if (j) {
          p([x - 8, 64 - h, x - 2, 56 - h, x + 6, 56 - h, x + 13, 65 - h], "#915bba");
          b(x - 6, 64 - h, 17, 2, color);
          b(x, 60 - h, 5, 2, white);
        } else
          for (let l = 0; l < h - 6; l += 6) {
            let f = l % 12 ? 1 : -1;
            p(
              [x + 3, 64 - l, x + 3 + f * 10, 51 - l, x + 3 + f * 3, 53 - l],
              l > 20 ? color : "#528951",
            );
          }
      }
    },
    19,
  ),
);

const gateArt = ["gear", "cliff", "lift"].map((type, id) =>
  art(
    76,
    92,
    (b, p, k, m, c) => {
      if (id === 0) {
        k(7, 22, 62, 68, "#304745");
        k(20, 15, 36, 13, dust);
        k(12, 31, 52, 48, "#163139", ice);
        seal(38, 54, 21, ice, c);
        for (let j = 0; j < 4; j++) {
          c.beginPath();
          c.ellipse(62, 54, 9 + j, 20 + j, 0, 0, TAU);
          c.strokeStyle = j % 2 ? gold : "#97632e";
          c.stroke();
        }
      }
      if (id === 1) {
        let R = rng(90);
        for (let y = 0; y < 92; y += 12)
          for (let x = 0; x < 70; x += 16) {
            let d = floor(R() * 6);
            p(
              [x, y + 3, x + 4, y - 2, x + 16, y, x + 15, y + 14, x, y + 14],
              ["#192132", "#313453", "#48486a"][d % 3],
            );
            b(x + 3, y, 10, 2, "#777c8c");
            b(x + 5, y + 2, 6, 2, "#6d9760");
          }
        for (let j = 0; j < 5; j++) {
          let x = 16 + (j % 2) * 18;
          k(x, 76 - 16 * j, 17, 6, dust, gold);
        }
        b(55, 0, 3, 88, gold);
        b(58, 0, 2, 88, "#894321");
        p([49, 25, 57, 14, 66, 25], lit);
      }
      if (id === 2) {
        k(0, 83, 76, 9, steel);
        k(4, 4, 68, 80, "#152131");
        m(() => {
          k(5, 9, 12, 74, "#45655d");
          b(9, 13, 3, 62, ice);
          b(25, 23, 2, 55, "#385055");
        });
        k(12, 2, 52, 9, dust);
        for (let y of [31, 47]) p([22, y, 38, y + 10, 54, y, 54, y + 7, 38, y + 18, 22, y + 7], gold);
      }
    },
    23,
  ),
);

export { beacons, blooms, gateArt, lootArt, orb };
