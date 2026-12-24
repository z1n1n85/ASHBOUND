import { canvas } from "../../engine/rendering/canvas.js";
import { noise, path, rect } from "../../engine/rendering/draw.js";

function art(w, h, fn, grain = 14) {
  let a = canvas(w, h),
    c = a.getContext("2d");
  let b = (...q) => rect(...q, c),
    p = (q, t) => path(q, t, c);
  function panel(x, y, w, h, t, f = "#c2afa0") {
    b(x, y, w, h, "#0c1014");
    b(x + 1, y + 1, w - 3, h - 3, t);
    b(x + 2, y + 1, w - 4, 1, f);
    b(x + 1, y + 2, 1, h - 4, "#ffffff44");
    b(x + 2, y + h - 4, w - 4, 2, "#110a1188");
  }
  function mirror(f) {
    for (let i of [1, -1]) {
      c.save();
      c.translate(i > 0 ? 0 : w, 0);
      c.scale(i, 1);
      f(i);
      c.restore();
    }
  }
  fn(b, p, panel, mirror, c);
  noise(c, w, h, grain);
  return a;
}
const black = "#100e15",
  steel = "#4b494c",
  dust = "#988371",
  bone = "#e2c293",
  blood = "#a52c21",
  fire = "#ff5416",
  lit = "#ffffa2";

export { art, black, bone, dust, fire, lit, steel };
