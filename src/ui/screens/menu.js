import { atlases, cover } from "../../engine/assets/images.js";
import { canvas, g } from "../../engine/rendering/canvas.js";
import { ink, milk, path, rect, red, white } from "../../engine/rendering/draw.js";
import { relief } from "../components/frames.js";
import { label } from "../../engine/rendering/font.js";
import { palette } from "../../engine/rendering/palette.js";
import { rng } from "../../shared/random.js";
import { menuState } from "../menu.js";
import { playState } from "../../features/player/play.js";
import { fullscreen } from "../../engine/input/pointer.js";
import { opts } from "../navigation.js";
import { hot } from "../components/widgets.js";

let ashMark;
function buildWordmark() {
  const glyphs = [
    [20, 15, 236, 242, 40, 52, 3],
    [729, 848, 185, 251, 34, 49, 6],
    [523, 285, 230, 263, 41, 54, 2],
    [261, 36, 246, 233, 43, 49, 7],
    [948, 581, 197, 245, 36, 49, 7],
    [54, 1119, 221, 240, 39, 48, 7],
    [722, 586, 222, 270, 39, 54, 7],
    [717, 42, 240, 229, 42, 47, 8],
  ];
  let mask = canvas(340, 68),
    c = mask.getContext("2d"),
    x = 4;
  c.fillStyle = "white";
  c.fillRect(0, 0, 340, 68);
  c.imageSmoothingQuality = "high";
  for (let [sx, sy, sw, sh, w, h, y] of glyphs) {
    c.drawImage(atlases[5], sx, sy, sw, sh, x, y, w, h);
    x += w + 2;
  }
  let a = canvas(x + 4, 68),
    ctx = a.getContext("2d"),
    u = c.getImageData(0, 0, 340, 68).data,
    r = rng(245);
  for (let [dx, dy, col] of [
    [2, 5, 0],
    [1, 3, 10],
    [1, 2, 11],
    [-1, 0, 3],
    [0, 0, -1],
  ]) {
    for (let j = 0; j < 68; j++)
      for (let i = 0; i < x; i++) {
        if (u[4 * (j * 340 + i)] > 142 || (i > x - 4 && j < 23) || (i > x - 12 && j < 15)) continue;
        let k = col >= 0 ? col : (j < 32 ? 9 : j < 48 ? 8 : 7) - (r() < 0.1 ? 1 : 0);
        ctx.fillStyle = palette[k];
        ctx.fillRect(i + dx, j + dy, 1, 1);
      }
  }
  ashMark = a;
}
function title() {
  rect(0, 0, 1280, 720, ink);
  if (cover.naturalWidth) g.drawImage(cover, 0, 0, 1280, 720);
  for (let i = 0; i < 40; i++) {
    let x = (i * 131 + 1260 - playState.time * (3 + (i % 9))) % 1280,
      y = (770 + i * 43 - ((playState.time * (6 + (i % 23))) % 770)) % 770;
    rect(x, y, 2 + (i % 3), 2, i % 2 ? "#f8ae4299" : "#da6440ae");
  }
  g.save();
  g.imageSmoothingEnabled = false;
  g.drawImage(ashMark, 52, 74, ashMark.width * 2, ashMark.height * 2);
  g.restore();
  let X = 64,
    Y = 514,
    w = 364,
    h = 126;
  rect(X - 5, Y - 5, w + 10, h + 10, "#09090deb");
  relief(X - 22, Y - 18, w + 44, h + 36, "vault");
  rect(X + 8, Y + 12, w - 16, h - 24, ink);
  opts().forEach(([name, f], i) => {
    let y = Y + 38 + i * 49,
      active = menuState.selection === i;
    if (active) path([X + 24, y - 10, X + 36, y, X + 24, y + 10], red);
    g.save();
    g.translate(X + 55, y);
    g.scale(1.27, 1);
    label(name, -1, 1, 25, "#28414a");
    label(name, 2, 0, 25, "#74342b");
    label(name, 0, 0, 25, active ? white : "#aba299");
    g.restore();
    hot(X + 4, y - 24, w - 8, 49, f, i);
  });
  for (let y = 1; y < 720; y += 3) rect(0, y, 1280, 1, "#08060923");
  rect(1176, 38, 48, 48, "#090e13b0");
  for (let i of [-1, 1])
    for (let j of [-1, 1])
      path(
        [1200 + 5 * i, 62 + 11 * j, 1200 + 11 * i, 62 + 11 * j, 1200 + 11 * i, 62 + 5 * j],
        milk,
        g,
        3,
      );
  hot(1176, 38, 48, 48, fullscreen);
}

export { ashMark, buildWordmark, title };
