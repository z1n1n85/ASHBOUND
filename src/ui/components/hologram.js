import { g } from "../../engine/rendering/canvas.js";
import { ice, path, rect, white } from "../../engine/rendering/draw.js";
import { label } from "../../engine/rendering/font.js";
import { playState } from "../../features/player/play.js";

// Draw before the final 16-colour pass. Small panels share the scan but omit the projector.
export function projection(x, y, w, h, tone = ice) {
  const t = playState.time,
    mid = x + w / 2;
  const cut = 8,
    bottom = y + h;
  const edge = [
    x,
    y + cut,
    x + cut,
    y,
    x + w - cut,
    y,
    x + w,
    y + cut,
    x + w,
    bottom - cut,
    x + w - cut,
    bottom,
    x + cut,
    bottom,
    x,
    bottom - cut,
    x,
    y + cut,
  ];
  if (h >= 35) {
    path(
      [mid - 12, bottom + 13, x + 16, bottom, x + w - 16, bottom, mid + 12, bottom + 13],
      tone + "26",
    );
    path([mid - 5, bottom + 13, mid - 62, bottom, mid + 62, bottom, mid + 5, bottom + 13], tone + "42");
    rect(mid - 16, bottom + 12, 32, 2, tone);
    rect(mid - 6, bottom + 12, 12, 2, white);
  }
  path(edge, "#04101ac9");
  path(edge, tone + "85", g, 2);
  for (let row = 4; row < h - 2; row += 4) rect(x + 7, y + row, w - 14, 1, tone + "30");
  const scan = Math.floor((t * 42 + y) % (h - 6));
  rect(x + 7, y + 3 + scan, w - 14, 2, tone + "40");
  for (const dir of [-1, 1]) {
    const side = dir === 1 ? x : x + w;
    for (const [yy, d] of [
      [y, 1],
      [bottom, -1],
    ])
      path([side + dir * 22, yy, side + dir * 8, yy, side, yy + 8 * d, side, yy + 11 * d], tone, g, 2);
  }
}

export function holo(text, cx, cy, limit, h = 38, size = 18, tone = ice) {
  const w = Math.min(limit, Math.max(108, Math.ceil(text.length * size * 0.6) + 56));
  projection(cx - w / 2, cy - h / 2, w, h, tone);
  label(text, cx + 1, cy + 2, size, "#001018", "center", "", g, w - 30);
  label(text, cx, cy, size, tone, "center", "", g, w - 30);
}
