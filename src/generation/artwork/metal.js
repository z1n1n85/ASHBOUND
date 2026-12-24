import { art, dust, steel } from "./drawing.js";
import { sealCount, sealOf } from "./seals.js";
import { tileset } from "./load.js";
import { gold, ice } from "../../engine/rendering/draw.js";
import { floor } from "../../shared/math.js";
import { rng } from "../../shared/random.js";
import { sceneState } from "../../features/world/scene.js";
import { seal } from "../../ui/components/frames.js";

export function doorTexture(room, outside = true) {
  if (room.type === 2) return 14;
  return outside && room.mapId ? 21 + room.mapId : 12;
}

function stationArt() {
  for (let j = 10; j <= 21; j++) {
    let a = art(
      64,
      64,
      (b, p, k, m, c) => {
        let blue = "#282f3e",
          silver = "#637287",
          dim = "#12151d",
          accent = j === 13 || j === 15 ? gold : ice;
        b(0, 0, 64, 64, dim);
        if ([10, 13, 12, 14].includes(j)) {
          k(0, 0, 64, 64, blue, silver);
          k(3, 6, 58, 49, j === 13 ? "#38303a" : "#383f61", silver);
          k(8, 8, 48, 44, dim, "#4b5078");
          for (let h = 0; h < 5; h++) k(11, 11 + h * 8, 42, 8, j === 13 ? "#5e524b" : "#464e71", silver);
          for (let x of [4, 56]) {
            b(x, 10, 3, 40, "#121523");
            b(x, 13, 2, 24, accent);
          }
          if (j === 10 || j === 13) {
            b(10, 27, 43, 3, accent);
            k(22, 18, 20, 22, "#151828", silver);
            seal(32, 29, 8, accent, c);
          }
          if (j === 12 || j === 14) {
            m(() => {
              p([0, 0, 12, 0, 22, 10, 28, 10, 28, 54, 20, 54, 12, 64, 0, 64], blue);
              b(2, 4, 4, 55, silver);
              b(7, 17, 3, 30, ice);
              b(28, 0, 4, 64, dim);
              b(29, 8, 2, 48, gold);
              for (let i = 0; i < 3; i++)
                p(
                  [
                    12 + i * 5,
                    21,
                    16 + i * 5,
                    25,
                    16 + i * 5,
                    40,
                    12 + i * 5,
                    44,
                    12 + i * 5,
                    38,
                    14 + i * 5,
                    35,
                    14 + i * 5,
                    28,
                    12 + i * 5,
                    27,
                  ],
                  j === 14 ? gold : ice,
                );
            });
            b(11, 2, 42, 6, dim);
            b(14, 3, 36, 2, j === 14 ? gold : ice);
          }
          for (let x = 1; x < 65; x += 8) p([x, 61, x + 4, 56, x + 8, 56, x + 4, 61], gold);
        } else if (j === 16) {
          let R = rng(53);
          b(0, 0, 64, 64, "#12182b");
          for (let i = 0; i < 40; i++) {
            let x = floor(R() * 78) - 9,
              y = floor(R() * 80) - 10,
              d = 8 + floor(R() * 14);
            p(
              [x, y + 4, x + d * 0.7, y, x + d, y + 4, x + d - 3, y + d, x, y + d + 1],
              ["#303649", "#36334b", "#273349"][i % 3],
            );
            p([x, y + 3, x + d * 0.7, y, x + d, y + 4, x + 2, y + 6], "#64687a");
            b(x, y + 6, 2, d - 4, "#141827");
            if (i % 3 === 0) {
              b(x + 2, y + 2, 8, 3, "#607836");
              b(x + 3, y + 4, 2, 8, "#364b27");
            }
          }
        } else {
          k(0, 0, 64, 64, "#252943", "#484c6d");
          for (let h = 0; h < 4; h++) k(3, h * 15 + 2, 58, 15, "#30364d", "#464b69");
          if (j === 17 || j === 18) {
            b(3, 4, 58, 56, "#1d2237");
            for (let x of [9, 49]) {
              k(x, 2, 7, 60, dim, silver);
              b(x + 2, 7, 3, 50, j === 17 ? "#a5dfca" : gold);
            }
            for (let y = 4; y < 60; y += 6) b(21, y, 21, 3, "#3a4467");
          }
          if (j === 19 || j === 20) {
            for (let h = 0; h < 60; h += 6) b(4, h + 3, 56, 1, silver);
            for (let x of [3, 58]) b(x, 0, 3, 64, j === 19 ? dust : steel);
            if (j === 19)
              for (let y of [26])
                p([16, y + 9, 32, y, 48, y + 9, 48, y + 14, 32, y + 5, 16, y + 14], gold);
          }
          if (j === 21) {
            for (let x = -8; x < 64; x += 15) p([x, 52, x + 10, 12, x + 17, 12, x + 7, 52], dust);
            b(0, 3, 64, 5, dust);
          }
        }
      },
      j === 16 ? 32 : 12,
    );
    const ctx = a.getContext("2d");
    const pixels = () => new Uint32Array(ctx.getImageData(0, 0, 64, 64).data.buffer);
    sceneState.tex[j] = pixels();
    // Bake each seal across both sliding leaves, keeping the plain door for outposts.
    if (j === 12) {
      for (let mapId = 1; mapId <= sealCount; mapId++) {
        sealOf({ mapId }, 32, 30, 3, ctx);
        ctx.fillStyle = "#584941";
        for (const x of [16, 46])
          for (const y of [14, 44]) ctx.fillRect(x, y, 2, 2);
        ctx.fillStyle = "#0a0b1080";
        ctx.fillRect(31, 11, 1, 38);
        sceneState.tex[doorTexture({ mapId })] = pixels();
      }
    }
  }

  // Match the seven atlas overrides after generating the station surfaces, as in ASHBOUND 2.

  for (let [i, j] of [
    [10, 9],
    [11, 14],
    [13, 10],
    [15, 13],
    [16, 11],
    [17, 7],
    [18, 8],
  ])
    sceneState.tex[i] = tileset[j];
}

export { stationArt };
