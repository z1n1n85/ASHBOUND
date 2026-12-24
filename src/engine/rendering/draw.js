import { g } from "./canvas.js";
import { clamp, round } from "../../shared/math.js";
import { rng } from "../../shared/random.js";

const milk = "#d4cabb",
  amber = "#c9aa78",
  gold = "#f8ae42",
  ice = "#78c2d1",
  red = "#da6440",
  ink = "#0a0b10",
  grey = "#8294a2",
  white = "#eee6d2";
function rect(x, y, w, h, c, ctx = g) {
  ctx.fillStyle = c;
  ctx.fillRect(round(x), round(y), round(w), round(h));
}
function box(x, y, w, h, c, d = 2, ctx = g) {
  ctx.strokeStyle = c;
  ctx.lineWidth = d;
  ctx.strokeRect(x, y, w, h);
}
function path(a, c, ctx = g, stroke = 0) {
  ctx.beginPath();
  ctx.moveTo(a[0], a[1]);
  for (let i = 2; i < a.length; i += 2) ctx.lineTo(a[i], a[i + 1]);
  if (stroke) {
    ctx.strokeStyle = c;
    ctx.lineWidth = stroke;
    ctx.stroke();
  } else {
    ctx.fillStyle = c;
    ctx.fill();
  }
}
// Original 5×7 bitmap typeface. Each base-32 digit encodes one row.
function grad(ctx, y, h, colors) {
  let v = ctx.createLinearGradient(0, y, 0, h);
  colors.forEach((c, i) => v.addColorStop(i / (colors.length - 1), c));
  return v;
}
function noise(ctx, w, h, amount, r = rng(55)) {
  let d = ctx.getImageData(0, 0, w, h),
    u = d.data;
  for (let i = 0; i < u.length; i += 4) {
    let b = (r() + r() - 1) * amount;
    if (u[i + 3] < 118) u[i + 3] = 0;
    else {
      u[i + 3] = 255;
      for (let k = 0; k < 3; k++) u[i + k] = clamp(u[i + k] + b, 0, 255) & 248;
    }
  }
  ctx.putImageData(d, 0, 0);
}

export { amber, box, gold, grad, grey, ice, ink, milk, noise, path, rect, red, white };
