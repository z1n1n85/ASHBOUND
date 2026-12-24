// Each output frame uses one 24-colour palette.
const palette = [
  "#0a0b10",
  "#1e1f29",
  "#382e30",
  "#354256",
  "#584941",
  "#586b80",
  "#8a969f",
  "#8d7158",
  "#c9aa78",
  "#eee6d2",
  "#742f29",
  "#d75e3b",
  "#f8ae42",
  "#78c2d1",
  "#405548",
  "#93b28a",
  "#12151d",
  "#292833",
  "#493e39",
  "#6b5750",
  "#ad8a68",
  "#d4cabb",
  "#a85d43",
  "#557080",
];
const lookup = new Uint32Array(32768);
let fallenLookup;
function preparePalette() {
  fillLookup(lookup, palette);
}
function fillLookup(table, colors) {
  const set = colors.map((c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)));
  for (let i = 0; i < 32768; i++) {
    let r = 4 + (i & 31) * 8,
      g = 4 + ((i >> 5) & 31) * 8,
      b = 4 + (i >> 10) * 8,
      dist = 1e9;
    for (let j = 0; j < set.length; j++) {
      let a = set[j],
        dr = r - a[0],
        dg = g - a[1],
        db = b - a[2],
        d = dr * dr * 0.88 + dg * dg * 1.34 + db * db * 0.78;
      if (d < dist) {
        table[i] = (255 << 24) | (a[2] << 16) | (a[1] << 8) | a[0];
        dist = d;
      }
    }
  }
}
const rgb = palette.map((c) => parseInt(c.slice(1), 16));
const packedPalette = rgb.map((n) => (0xff000000 | ((n & 255) << 16) | (n & 65280) | (n >>> 16)) >>> 0);
function quantize(u, table = lookup) {
  for (let i = 0; i < u.length; i++) {
    let n = u[i];
    u[i] = table[((n >> 3) & 31) | ((n >> 6) & 992) | ((n >> 9) & 31744)];
  }
  return u;
}
function indexed(ctx, w, h, dead = false) {
  if (dead && !fallenLookup) {
    const colors = palette.slice();
    colors[3] = "#171d2a";
    colors[5] = "#313749";
    colors[14] = "#071712";
    colors[15] = "#0a241e";
    fallenLookup = new Uint32Array(lookup.length);
    fillLookup(fallenLookup, colors);
  }
  let img = ctx.getImageData(0, 0, w, h);
  quantize(new Uint32Array(img.data.buffer), dead ? fallenLookup : lookup);
  ctx.putImageData(img, 0, 0);
}

export { indexed, packedPalette, palette, preparePalette, quantize };
