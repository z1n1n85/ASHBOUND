// Carved ribs and instrument lenses, drawn on the same 2:1 grid as the inventory.
const bone = ["#08080d", "#292024", "#59423b", "#967456", "#e1bd85"];
const alloy = ["#070912", "#1b1b25", "#394052", "#647381", "#acb4b1"];

export function rib(c, x, y, a, b, u, v, r, metal = false) {
  const shades = metal ? alloy : bone;
  for (let i = 0; i < 5; i++) {
    const w = [1.32, 1, 0.69, 0.34, 0.12][i] * r;
    const offset = [0, 0, -0.17, -0.3, -0.37][i] * r;
    c.beginPath();
    c.moveTo(x, y + offset + w);
    c.quadraticCurveTo(a, b + offset + w, u, v);
    c.quadraticCurveTo(a, b + offset - w, x, y + offset - w);
    c.fillStyle = shades[i];
    c.fill();
  }
}

export function sensor(c, x, y, r, light) {
  c.save();
  c.translate(x, y);
  for (const [size, color] of [
    [1.14, bone[0]],
    [1, bone[3]],
    [0.92, bone[1]],
    [0.76, alloy[3]],
    [0.68, alloy[0]],
    [0.46, alloy[2]],
    [0.34, light],
  ]) {
    c.fillStyle = color;
    c.beginPath();
    c.arc(0, 0, r * size, 0, Math.PI * 2);
    c.fill();
  }
  c.fillStyle = "#eee6d2";
  c.fillRect(-2, -2, 2, 2);
  for (let i = 0; i < 16; i++) {
    c.rotate(Math.PI / 8);
    c.fillStyle = i % 4 ? bone[2] : bone[4];
    c.fillRect(-0.5, -r, 1, i % 4 ? 2 : 3);
  }
  c.restore();
}

export function crest(c, length, height) {
  rib(c, 0, height, 0, 0, length, 0, height * 0.49, true);
  for (let i = 0; i < 11; i++) {
    const f = i / 11,
      x = length * f * 0.87,
      y = height * (1 - f) ** 2;
    rib(
      c,
      x,
      y + 2,
      x + length * 0.04,
      -2,
      x + length * 0.25,
      1,
      1 + height * 0.22 * (1 - f),
      i % 3 === 0,
    );
  }
  rib(c, 0, height + 2, length * 0.3, 1, length, 2, 2.4);
}
