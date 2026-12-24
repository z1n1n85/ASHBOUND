import { atlases } from "../../engine/assets/images.js";
import { canvas, g } from "../../engine/rendering/canvas.js";
import { box, path, rect, white } from "../../engine/rendering/draw.js";
import { label } from "../../engine/rendering/font.js";
import { PI, TAU, cos, min, round, sin } from "../../shared/math.js";
import { rng } from "../../shared/random.js";
import { crest, rib, sensor } from "./carapace.js";

// Cached low-resolution cast iron reliefs. All ornament is drawn at half scale.
const metalCache = new Map();
function relief(x, y, w, h, kind = "panel") {
  let key = kind + "/" + w + "/" + h,
    img = metalCache.get(key);
  if (!img) {
    let W = round(w / 2),
      H = round(h / 2),
      c = canvas(W, H),
      ctx = c.getContext("2d", { willReadFrequently: true }),
      pr = rng(W + H * 2013);
    let brass = ["#100e11", "#352a22", "#69513b", "#a6875e", "#dfc69d"],
      steel = ["#0a0a0c", "#252227", "#453f3e", "#726c66", "#b2a799"];
    function line(x, y, w, h, col) {
      ctx.fillStyle = col;
      ctx.fillRect(round(x), round(y), round(w), round(h));
    }
    function ring(x, y, r, col, inside = false) {
      ctx.beginPath();
      ctx.arc(x, y, r, 0, TAU);
      if (inside) {
        ctx.fillStyle = col;
        ctx.fill();
      } else {
        ctx.strokeStyle = col;
        ctx.lineWidth = 1;
        ctx.stroke();
      }
    }
    function bolt(x, y, r = 3, m = brass) {
      for (let j = 0; j < r; j++) ring(x, y, r - j, m[j === 0 ? 0 : j === 1 ? 2 : 1], true);
      line(x - 1, y - 1, 2, 1, m[4]);
      line(x - 2, y, 1, 1, m[3]);
      line(x, y + 1, 2, 1, m[0]);
    }
    function wire(x, y, a, b, e, f, u, v, width = 3, m = steel) {
      for (let [z, t, d] of [
        [1, width + 2, 0],
        [0, width, 1],
        [-0.6, width * 0.65, 2],
        [-1, 1, 3],
      ]) {
        ctx.lineWidth = t;
        ctx.strokeStyle = m[d];
        ctx.beginPath();
        ctx.moveTo(x, y + z);
        ctx.bezierCurveTo(a, b + z, e, f + z, u, v + z);
        ctx.stroke();
      }
    }
    function mirrors(fn) {
      for (let a of [1, -1])
        for (let b of [1, -1]) {
          ctx.save();
          ctx.translate(a === 1 ? 0 : W, b === 1 ? 0 : H);
          ctx.scale(a, b);
          fn();
          ctx.restore();
        }
    }
    function lip(t, m) {
      for (let i = 0; i < 4; i++) {
        let s = t + i;
        line(s, s, W - 2 * s, 1, m[[0, 3, 2, 0][i]]);
        line(s, H - s - 1, W - 2 * s, 1, m[[0, 1, 2, 0][i]]);
        line(s, s, 1, H - 2 * s, m[[0, 2, 1, 0][i]]);
        line(W - 1 - s, s, 1, H - 2 * s, m[[0, 1, 2, 0][i]]);
      }
    }
    let copper = kind === "lit" || kind === "chosen",
      m = copper ? brass : steel;
    if (kind === "rack") {
      mirrors(() => {
        wire(24, H / 2, 24, 7, 24, 9, W / 2, 9, 10);
        wire(15, H / 2, 15, -8, 44, 5, W / 2, 4, 3, brass);
        for (let i = 0; i < 12; i++) {
          const y = H / 2 - (i * (H / 2 - 13)) / 12;
          rib(ctx, 25, y, 6 + i * 0.8, y + 7, 2 + i * 1.6, y - 15, 4, i % 3 === 0);
        }
        for (let i = 0; i < 11; i++) {
          const x = W / 2 - i * 6;
          rib(ctx, x, 10, x - 3, 3, x - 16, 1, 3, i % 3 === 1);
        }
        wire(10, H / 2, 4, 2, 32, 1, 88, 10, 3);
        sensor(ctx, 15, H / 2, 10, "#78c2d1");
        sensor(ctx, W / 2, 9, 7, "#f8ae42");
      });
    } else if (kind === "spine") {
      mirrors(() => {
        wire(W / 2, 0, W / 2, 40, 2, 61, W / 2, H / 2, 6);
        wire(W / 2, 0, 3, 38, W / 2 - 4, 66, W / 2, H / 2, 3, brass);
        wire(0, 2, W / 2, 18, W / 2 + 2, 27, W / 2, 65);
        for (let j = 0; j < 10; j++) {
          let t = 10 + j * 5;
          wire(W / 2 - 1, t + 4, W / 2 - 9, t + 6, 11, t, 9 - j * 0.75, t - 6, 3);
        }
        wire(0, H / 2 - 4, 5, H / 2 - 21, 10, H / 2 - 30, 1, H / 2 - 66, 4);
      });
      for (let r = 25; r >= 15; r--)
        ring(W / 2, H / 2, r, [0, 1, 3, 2, 0, 1, 2, 3, 1, 0, 0].map((i) => brass[i])[25 - r], true);
      for (let i = 0; i < 12; i++) {
        let t = (i * PI) / 6;
        bolt(W / 2 + cos(t) * 22, H / 2 + sin(t) * 22, 2, steel);
      }
    } else if (kind === "wing") {
      mirrors(() => {
        let k = W / 2;
        wire(0, H, k * 0.28, H - 2, k * 0.57, 6, k, 9, 4);
        wire(k * 0.14, H, k * 0.41, H - 4, k * 0.56, 6, k, 4, 2, brass);
        for (let j = 0; j < 9; j++) {
          let u = k - (j + 1) * 6;
          wire(u - 5, H, u, H - 7, u, H - 9, u + 4, H - 15 + (j % 3) * 1.5, 3);
        }
        line(0, H - 2, k, 1, brass[3]);
      });
      bolt(W / 2, H / 2, 6);
    } else {
      let slot = kind === "slot" || kind === "chosen",
        button = kind === "button" || kind === "lit",
        vault = kind === "vault";
      let color = ctx.createLinearGradient(0, 0, 0, H);
      color.addColorStop(0, copper ? "#493624" : slot ? "#1b1818" : "#302a28");
      color.addColorStop(0.5, copper ? "#251d18" : "#0d0d12");
      color.addColorStop(1, copper ? "#403022" : "#191618");
      ctx.fillStyle = color;
      ctx.fillRect(0, 0, W, H);
      if (slot) {
        lip(0, copper ? brass : ["#070709", "#211c1e", "#352d29", "#544133", "#948169"]);
        if (copper)
          mirrors(() => {
            line(2, 2, 10, 1, brass[4]);
            line(2, 2, 1, 10, brass[4]);
            line(4, 4, 2, 2, brass[3]);
          });
      } else {
        lip(0, m);
        lip(vault ? 11 : 4, brass);
        mirrors(() => {
          let span = min(W * 0.4, vault ? 86 : button ? 22 : 36),
            ht = min(H * 0.48, vault ? 55 : button ? 10 : 17);
          wire(3, ht, 3, 4, 9, 3, span, 2, 3, m);
          wire(1, ht, 8, 7, 11, 5, span * 0.68, 5, 2, brass);
          if (vault) {
            wire(5, ht * 1.9, 5, 7, 14, 7, span * 1.3, 7, 5);
            for (let i = 0; i < 9; i++) {
              let k = i * 4 + 8;
              wire(k + 10, 11, k + 1, 10, k + 4, 6, k, 2, 2);
              wire(11, k + 9, 10, k + 3, 6, k + 4, 2, k, 2);
            }
            for (let j = 1; j <= 3; j++) {
              line(W / 2 - j * 7, 1, 4, 9, steel[1]);
              line(W / 2 - j * 7, 2, 1, 7, steel[3]);
            }
            bolt(W / 2, 6, 5);
            bolt(6, H / 2, 4);
          }
          crest(ctx, min(W * 0.39, vault ? 100 : button ? 36 : 48), vault ? 14 : button ? 4 : 6);
          if (vault) {
            ctx.save();
            ctx.transform(0, 1, 1, 0, 0, 0);
            crest(ctx, min(84, H * 0.42), 13);
            ctx.restore();
            for (let j = 0; j < 7; j++) {
              const x = W / 2 - 9 - j * 5;
              rib(ctx, x, 0, x + 1, 10, W / 2, 10, 3, j % 2 === 0);
            }
            sensor(ctx, 9, 9, 8, "#78c2d1");
            sensor(ctx, W / 2, 6, 6, "#c9aa78");
          } else {
            bolt(5, 5, 3, copper ? steel : brass);
            if (H >= 24) sensor(ctx, 5, H / 2, 4, copper ? "#f8ae42" : "#586b80");
          }
        });
      }
    }
    let bits = ctx.getImageData(0, 0, W, H),
      d = bits.data;
    for (let i = 0; i < d.length; i += 4)
      if (d[i + 3]) {
        let grain = (pr() - 0.5) * min(45, d[i] * 0.36) + (pr() > 0.993 ? 18 : 0);
        for (let j = 0; j < 3; j++) d[i + j] += grain;
      }
    ctx.putImageData(bits, 0, 0);
    img = c;
    metalCache.set(key, img);
  }
  g.save();
  g.imageSmoothingEnabled = false;
  g.drawImage(img, x, y, w, h);
  g.restore();
}
function casing(x, y, w, h) {
  relief(x - 4, y - 4, w + 8, h + 8);
}
function ironBoard() {
  rect(0, 0, 1280, 720, "#100e11");
  g.save();
  g.globalAlpha = 0.21;
  g.imageSmoothingEnabled = false;
  for (let i = 0; i < 8; i++)
    for (let j = 0; j < 5; j++)
      g.drawImage(
        atlases[2],
        atlases[2].width * 0.75 + 3,
        atlases[2].height * 0.25 + 3,
        atlases[2].width * 0.25 - 6,
        atlases[2].height * 0.25 - 6,
        i * 160,
        j * 160,
        160,
        160,
      );
  g.restore();
  relief(12, 6, 1256, 708, "vault");
  rect(40, 34, 1200, 652, "#09090cc4");
  relief(587, 159, 105, 406, "spine");
}
function inscription(str, x, y, size = 23, color = white, align = "left") {
  label(str, x + 2, y + 2, size, "#070709", align);
  label(str, x, y, size, color, align);
}

function trim(x, y, w, h, col = "#997948") {
  box(x, y, w, h, col, 2);
  box(x + 4, y + 4, w - 8, h - 8, col + "66", 1);
  for (let i of [x, x + w])
    for (let j of [y, y + h]) path([i, j - 5, i + 5, j, i, j + 5, i - 5, j], col);
}
function seal(x, y, r, col, ctx = g) {
  ctx.save();
  ctx.translate(x, y);
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = col;
  for (let k of [0.72, 1]) {
    ctx.beginPath();
    ctx.arc(0, 0, r * k, 0, TAU);
    ctx.stroke();
  }
  for (let j = 0; j < 16; j++) {
    ctx.rotate(PI / 8);
    rect(-1, 0.8 * r, 2, (j % 4 ? 0.1 : 0.36) * r, col, ctx);
  }
  path([-r * 0.47, -r * 0.24, 0, r * 0.23, r * 0.47, -r * 0.24], col, ctx, 2);
  rect(-1, 0.22 * r, 2, 0.61 * r, col, ctx);
  ctx.beginPath();
  ctx.arc(0, -r * 0.31, 0.18 * r, 0, TAU);
  ctx.stroke();
  ctx.restore();
}

export { casing, inscription, ironBoard, relief, seal, trim };
