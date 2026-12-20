import { canvas, g } from "../engine/canvas.js";
import { palette } from "../engine/palette.js";
import { crest, rib, sensor } from "./carapace.js";

// Coordinates run inward from each corner. Rasterize the metalwork once at half resolution.
function mount(right, bottom, w, h, light) {
  const image = canvas(220, 180),
    c = image.getContext("2d");
  function plate(points, color, rim) {
    c.beginPath();
    for (let i = 0; i < points.length; i += 2) c.lineTo(points[i], points[i + 1]);
    c.closePath();
    c.fillStyle = palette[color];
    c.fill();
    c.strokeStyle = palette[rim];
    c.stroke();
  }
  function hose(x, y, u, v, a, b) {
    c.beginPath();
    c.moveTo(x, y);
    c.bezierCurveTo(u, y, u, v, a, b);
    for (const [width, col, dash] of [
      [10, 0, []],
      [8, 4, []],
      [7, 2, [2, 2]],
      [4, 7, [2, 2]],
      [2, 8, [1, 7]],
    ]) {
      c.lineWidth = width;
      c.strokeStyle = palette[col];
      c.setLineDash(dash);
      c.stroke();
    }
    c.setLineDash([]);
    c.lineWidth = 1;
  }
  const lip = right && !bottom ? 36 : 20;
  plate([-2, -2, w + 18, -2, w, 17, w, h - 12, 31, h - 6, -2, h + lip], 0, 0);
  plate([-1, -1, w + 11, -1, w - 5, 14, w - 13, h - 8, 28, h - 9, -1, h + lip - 6], 2, 5);
  plate([-1, 1, w - 19, 1, w - 28, 12, 11, 12, 11, h - 15, -1, h + 5], 1, 4);
  for (let i = 22; i < w - 22; i += 6) {
    c.fillStyle = palette[4];
    c.fillRect(i, 2, 3, 9);
    c.fillStyle = palette[0];
    c.fillRect(i + 1, 3, 2, 8);
  }
  hose(w - 45, 17, w - 25, 5, w + 24, -6);
  hose(12, h - 24, 4, h - 16, -9, h + 8);
  hose(48, h - 13, 13, h - 3, -8, h + lip + 5);
  if (right && !bottom) hose(69, h - 5, 14, h + 4, -7, h + 49);
  for (let y = 18; y < h - 28; y += 13) {
    c.fillStyle = palette[0];
    c.fillRect(1, y, 10, 12);
    c.fillStyle = palette[5];
    c.fillRect(2, y + 1, 8, 2);
    c.fillStyle = palette[4];
    c.fillRect(2, y + 4, 8, 5);
  }
  crest(c, 78, 17);
  c.save();
  c.transform(0, 1, 1, 0, 0, 0);
  crest(c, 62, 15);
  c.restore();
  c.save();
  c.translate(w - 31, 0);
  crest(c, 65, 21);
  c.restore();
  c.save();
  c.translate(0, h - 6);
  crest(c, 76, lip);
  c.restore();
  for (let i = 0; i < 6; i++) {
    const y = h + lip + 9 - i * 5;
    rib(c, -5, y, 10 + i * 2, h - 4, 56 + i * 4, h - 4, 4, i % 2 === 0);
    rib(c, w + 30 - i * 5, -3, w - 4, 6 + i * 2, w - 5, 32 + i * 2, 4, i % 3 === 0);
  }
  sensor(c, 9, 8, 9, palette[light]);
  sensor(c, w + 1, 7, 8, palette[light]);
  sensor(c, 9, h + 1, 9, palette[light]);
  if (!right && !bottom) {
    plate([6, 48, 141, 48, 141, 84, 128, 98, 15, 98, -2, 111, -2, 67], 1, 7);
    hose(165, 46, 149, 49, 135, 84);
    hose(47, 93, 13, 97, -7, 112);
    for (let i = 0; i < 7; i++) rib(c, 133, 91 - i * 5, 146, 58 - i, 177 - i * 3, 50, 4, i % 2 === 0);
    rib(c, 15, 95, 101, 105, 145, 86, 3, true);
    sensor(c, 137, 87, 9, palette[light]);
  }
  return { image, right, bottom };
}

let mounts;
export function visor() {
  mounts ??= [
    mount(false, false, 185, 54, 12),
    mount(true, false, 116, 131, 13),
    mount(false, true, 174, 60, 11),
    mount(true, true, 175, 96, 12),
  ];
  for (const { image, right, bottom } of mounts) {
    g.save();
    g.imageSmoothingEnabled = false;
    g.translate(right ? 1280 : 0, bottom ? 720 : 0);
    g.scale(right ? -2 : 2, bottom ? -2 : 2);
    g.drawImage(image, 0, 0);
    g.restore();
  }
}
