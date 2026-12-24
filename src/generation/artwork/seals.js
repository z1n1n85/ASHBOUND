import { amber, box, ink, rect, white } from "../../engine/rendering/draw.js";
import { round } from "../../shared/math.js";

const signs = [
  ["00011000", "00111100", "01100110", "11000011", "11011011", "01100110", "00111100", "00011000"],
  ["00011000", "01011010", "11011011", "11011011", "01111110", "00011000", "00011000", "00011000"],
  ["00111100", "01100110", "11000011", "11000011", "01100110", "00111100", "00011000", "00111100"],
  ["00011000", "00011000", "11111111", "01111110", "00100100", "01100110", "11000011", "10000001"],
  ["11111111", "11000011", "01100110", "00111100", "00111100", "01100110", "11000011", "11111111"],
];
export function sealOf(s, x, y, size = 2, ctx, framed = true) {
  let d = size * 4 + 6;
  x = round(x);
  y = round(y);
  if (framed) {
    rect(x - d - 2, y - d - 2, 2 * d + 4, 2 * d + 4, ink, ctx);
    box(x - d, y - d, 2 * d, 2 * d, amber, 2, ctx);
  }
  for (let [j, row] of signs[s.mapId - 1].entries())
    for (let i = 0; i < 8; i++)
      if (row[i] === "1") rect(x + (i - 4) * size, y + (j - 4) * size, size, size, white, ctx);
}

export const sealCount = signs.length;
