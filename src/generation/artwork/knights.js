import { ice, gold, red } from "../../engine/rendering/draw.js";
import { atlases } from "../../engine/assets/images.js";
import { sprite } from "./sprites.js";
import { canvas } from "../../engine/rendering/canvas.js";

// Full-body columns follow floor order. Portraits use a different order.
const likenesses = [
  { portrait: 1, figure: 0 }, // Звонарь — решётка, голубая подсветка
  { portrait: 0, figure: 1 }, // Рыцарь — красные линзы, ключ
  { portrait: 2, figure: 2 }, // Сборщик — янтарное забрало, кадило
];
// Small panel lamps stay legible at the native 132-pixel sprite height.
function instrumentLights(icon, figure) {
  const ctx = icon.getContext("2d");
  function lamp(x, y, w, h, tone) {
    ctx.fillStyle = tone;
    ctx.fillRect(x, y, w, h);
  }
  if (figure === 0) {
    lamp(54, 33, 3, 1, ice);
    lamp(63, 58, 1, 4, ice);
    lamp(40, 59, 3, 1, ice);
  } else if (figure === 1) {
    for (const x of [38, 44]) lamp(x, 12, 2, 2, red);
    for (const y of [31, 33, 35]) lamp(40, y, 5, 1, red);
  } else {
    lamp(31, 17, 7, 1, gold);
    for (const x of [20, 23, 26]) lamp(x, 50, 1, 3, gold);
    lamp(6, 54, 3, 1, gold);
  }
}
const portraits = [],
  knightIcons = [];
function prepareKnights() {
  for (const { portrait: col, figure } of likenesses) {
    let pic = canvas(175, 267),
      ctx = pic.getContext("2d"),
      src = atlases[4];
    ctx.imageSmoothingQuality = "medium";
    ctx.drawImage(src, (col * src.width) / 3 + 5, 0, src.width / 3 - 10, src.height, 0, 0, 175, 267);
    portraits.push(pic);
    // The spiked shoulder extends past the first third of the 1536px atlas.
    const icon =
      figure === 0
        ? sprite(9, 0, 0, 1, 1, 132)
        : sprite(6, figure, 0, 3, 1, 132, undefined, [0, 466, 1024, 1536]);
    instrumentLights(icon, figure);
    knightIcons.push(icon);
  }
}
export { knightIcons, portraits, prepareKnights };
