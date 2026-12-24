import { canvas, g } from "./canvas.js";
import { milk } from "./draw.js";
import { max, min, round } from "../../shared/math.js";

const pixels = {
  A: "e h h v h h h",
  B: "uhhuhhu",
  C: "fgggggf",
  D: "uhhhhhu",
  E: "vggug gv",
  F: "vgguggg",
  G: "fggnhhf",
  H: "hhhvhhh",
  I: "e44444e",
  J: "72222ic",
  K: "hikokih",
  L: "ggggggv",
  M: "hrllhhh",
  N: "hpll jhh",
  O: "ehhhhhe",
  P: "uhhuggg",
  Q: "ehhhlic",
  R: "uhhukh h",
  S: "f g g e 1 1 u",
  T: "v444444",
  U: "hhhhhhe",
  V: "hhhhha4",
  W: "hhhllle",
  X: "hha4ahh",
  Y: "hha4444",
  Z: "v1248gv",
  Б: "vgguhhu",
  Г: "vgggggg",
  Д: "eaaaavh",
  Ё: "a0v gugv",
  Ж: "lllelll",
  З: "u11e11u",
  И: "hhjlphh",
  Й: "a4hj lph",
  Л: "f99999h",
  П: "vhhhhhh",
  У: "hhh f11u",
  Ф: "4ellle4",
  Ц: "iii iiv1",
  Ч: "hhh f111",
  Ш: "llllllv",
  Щ: "lllllv1",
  Ъ: "o88e99e",
  Ы: "hhhtllt",
  Ь: "ggguhhu",
  Э: "uh17 1hu",
  Ю: "illtlli",
  Я: "fhhf59h",
  0: "ehjlphe",
  1: "4c4444e",
  2: "eh1248v",
  3: "u11e11u",
  4: "26aiv22",
  5: "vggu11u",
  6: "egguhhe",
  7: "v124888",
  8: "ehhehhe",
  9: "ehhf11e",
  а: "00e1fhf",
  б: "36gehhe",
  в: "00uhuhu",
  г: "00vgggg",
  д: "00eaavh",
  е: "00ehvge",
  ё: "a0ehvge",
  ж: "00llell",
  з: "00u161u",
  и: "00hjlph",
  й: "a4hjlph",
  к: "00hioih",
  л: "00f999h",
  м: "00hrlhh",
  н: "00hhvhh",
  о: "00ehhhe",
  п: "00vhhhh",
  р: "00uhhug g",
  с: "00fgggf",
  т: "00v4444",
  у: "00hhh f1e",
  ф: "04ellle4",
  х: "00ha4ah",
  ц: "00iiiv1",
  ч: "00hhf11",
  ш: "00llllv",
  щ: "00lllv1",
  ъ: "00o8e9e",
  ы: "00hhtlt",
  ь: "00gguhu",
  э: "00eh71e",
  ю: "00iltli",
  я: "00fhf9h",
  " ": "0000000",
  "!": "4444404",
  "?": "eh12404",
  "/": "11248gg",
  "+": "004v400",
  "-": "000e000",
  "—": "000v000",
  "×": "00a4a00",
  "%": "hp248jh",
  "°": "4aa4000",
  "←": "048v840",
  "→": "042v240",
  "∞": "00alla0",
  "*": "04lev a0",
  "•": "0004e40",
  "◆": "04eve40",
  "[": "e88888e",
  "]": "e22222e",
  "(": "2488842",
  ")": "8422248",
  "«": "005ak a5",
  "»": "00ka5ak",
  ":": "0400040",
  ".": "0000066",
  ",": "00000648",
  "↑": "4el4444",
  "↓": "4444le4",
  "#": "aavavaa",
  _: "000000v",
  "=": "00v0v00",
};
for (let [i, c] of [..."АВЕКМНОРСТХ"].entries()) pixels[c] = pixels["ABEKMHOPCTX"[i]];
pixels["–"] = pixels["−"] = pixels["—"];
const bitmap = {};
for (let [k, shape] of Object.entries(pixels)) {
  let lines = (bitmap[k] = []);
  [...shape.replaceAll(" ", "")].forEach((row, y) => {
    let bits = parseInt(row, 32);
    for (let x = 0; x < 5; ) {
      if (!(bits & (16 >> x))) {
        x++;
        continue;
      }
      let a = x++;
      while (x < 5 && bits & (16 >> x)) x++;
      lines.push([a, x, y]);
    }
  });
}
const textCache = new Map();
function label(s, x, y, size = 18, c = milk, align = "left", font = "", ctx = g, limit = Infinity) {
  let str = String(s),
    step = min(size * 0.6, limit / max(1, str.length)),
    w = step / 6,
    h = max(1, round(size / 9)),
    top = round(y - h * 3.5);
  x -= step * str.length * (align === "center" ? 0.5 : align === "right" ? 1 : 0);
  let key = size + "/" + step + "/" + c + "/" + str,
    img = textCache.get(key);
  if (!img) {
    if (textCache.size >= 384) textCache.delete(textCache.keys().next().value);
    img = canvas(Math.ceil(step * str.length) + 2, h * 8);
    let pen = img.getContext("2d");
    pen.fillStyle = c;
    let u = 0;
    for (let ch of str) {
      let rows = bitmap[ch] || bitmap[ch.toUpperCase()] || bitmap["?"];
      let left = round(u + w * 0.5);
      for (let [a, b, j] of rows)
        pen.fillRect(left + round(a * w), j * h, round(b * w) - round(a * w), h);
      u += step;
    }
    textCache.set(key, img);
  }
  ctx.drawImage(img, round(x), top);
}
function head(s, x, y, z = 32, c = milk, a = "left") {
  label(s, x, y, z, c, a);
}

export { bitmap, head, label, pixels };
