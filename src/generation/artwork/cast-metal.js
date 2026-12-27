import { canvas } from "../../engine/rendering/canvas.js";
import { palette, quantize } from "../../engine/rendering/palette.js";
import { rng } from "../../shared/random.js";

// Bake the courtyard sprites once, with the same grain in every animation frame.
export function castMetal(w, h, draw) {
  const sprite = canvas(w, h);
  const c = sprite.getContext("2d");
  const random = rng(918);
  c.lineJoin = c.lineCap = "round";
  function paint(shape, fill, edge, weight) {
    const path = typeof shape === "string" ? new Path2D(shape) : shape;
    if (fill != null) {
      c.fillStyle = palette[fill] ?? fill;
      c.fill(path);
    }
    if (edge != null) {
      c.strokeStyle = palette[edge];
      c.lineWidth = weight;
      c.stroke(path);
    }
  }
  function line(path, color = 0, width = 1) {
    paint(path, null, color, width);
  }
  function oval(x, y, rx, ry, fill, edge, width = 1) {
    const path = new Path2D();
    path.ellipse(x, y, rx, ry, 0, 0, 2 * Math.PI);
    paint(path, fill, edge, width);
  }
  function glow(x, y, r, colors = [9, 8, 7, 4, 2, 0]) {
    const grad = c.createRadialGradient(x, y, 0, x, y, r);
    colors.forEach((v, i) => grad.addColorStop(i / (colors.length - 1), palette[v]));
    return grad;
  }
  function plate(path, x, y, r, colors) {
    paint(path, glow(x, y, r, colors), 0, 2);
  }
  function hose(path, width = 5, mid = 4, glint = 7) {
    line(path, 0, width + 2);
    line(path, mid, width - 1);
    c.save();
    c.translate(-0.5, -width / 4);
    line(path, glint);
    c.restore();
  }
  function joint(x, y, r) {
    oval(x, y, r, r, glow(x - r / 2, y - r / 2, r * 1.8), 0, 2);
    oval(x, y, r * 0.69, r * 0.69, 0, 4);
    oval(x, y, r * 0.39, r * 0.39, 3, 7);
    line(`M${x - r / 4} ${y}l${r / 2} -1`, 0, 1.5);
  }
  function studs(...points) {
    for (const [x, y] of points) {
      oval(x, y + 0.8, 1.6, 1.6, 8);
      oval(x, y, 1.5, 1.5, 0);
    }
  }
  function mirror(fn) {
    fn(1);
    c.save();
    c.translate(w, 0);
    c.scale(-1, 1);
    fn(-1);
    c.restore();
  }
  draw({ c, paint, plate, line, oval, glow, hose, joint, studs, mirror });
  const image = c.getImageData(0, 0, w, h);
  const bytes = image.data;
  const pixels = new Uint32Array(bytes.buffer);
  const mask = new Uint8Array(pixels.length);
  for (let i = 0; i < pixels.length; i++) {
    mask[i] = bytes[4 * i + 3] >= 128 ? 1 : 0;
    const grit = (random() - 0.5) * 23 + (((i % w) ^ Math.floor(i / w)) & 1 ? 7 : -7);
    for (let j = 0; j < 3; j++) bytes[4 * i + j] += grit;
  }
  quantize(pixels);
  for (let i = 0; i < pixels.length; i++) if (!mask[i]) pixels[i] = 0;
  c.putImageData(image, 0, 0);
  return sprite;
}
