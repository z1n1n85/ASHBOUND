import { atlases } from "./assets.js";
import { art, dust, steel } from "./drawing.js";
import { sprite } from "./sprites.js";
import { gunCol } from "../data/weapons.js";
import { canvas } from "../engine/canvas.js";
import { amber, gold, ice, milk, white } from "../engine/draw.js";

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
    // The spiked shoulder extends past the first third of the 1536px atlas.
    knightIcons.push(sprite(6, z, 0, 3, 1, 132, undefined, [0, 482, 1024, 1536]));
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
