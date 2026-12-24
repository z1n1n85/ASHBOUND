import { art, black, dust, lit, steel } from "./drawing.js";
import { gold, ice, white } from "../../engine/rendering/draw.js";
import { TAU, floor } from "../../shared/math.js";
import { rng } from "../../shared/random.js";

const lootArt = [];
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

export { blooms, lootArt, orb };
