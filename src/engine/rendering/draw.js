import { g } from "./canvas.js";
import { clamp, round } from "../../shared/math.js";
import { rng } from "../../shared/random.js";

export {milk,amber,gold,ice,red,ink,grey,white} from "./colors.js";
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

export { box, grad, noise, path, rect };
