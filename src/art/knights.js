import { atlases } from "./assets.js";
import { sprite } from "./sprites.js";
import { canvas } from "../engine/canvas.js";

const portraits = [],
  knightIcons = [];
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
}
export { knightIcons, portraits, prepareKnights };
