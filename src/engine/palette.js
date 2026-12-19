// Indexed output palette shared by every scene and all menus.
const palette = [
  "#0a0b10",
  "#12151d",
  "#1c202b",
  "#282f3e",
  "#364257",
  "#48556a",
  "#637287",
  "#8294a2",
  "#252227",
  "#342d2e",
  "#493e39",
  "#604f44",
  "#80664d",
  "#a28661",
  "#c9aa78",
  "#eacf9b",
  "#49494b",
  "#62605d",
  "#85817a",
  "#aba299",
  "#d4cabb",
  "#eee6d2",
  "#492727",
  "#74342b",
  "#a34832",
  "#da6440",
  "#f8ae42",
  "#28414a",
  "#3f7584",
  "#78c2d1",
  "#425348",
  "#92ae8a",
];
const lookup = new Uint32Array(32768);
function preparePalette() {
  const set = palette.map((c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)));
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
        lookup[i] = (255 << 24) | (a[2] << 16) | (a[1] << 8) | a[0];
        dist = d;
      }
    }
  }
}
const rgb32 = palette.map((c) => parseInt(c.slice(1), 16));
const pal32 = rgb32.map((n) => (0xff000000 | ((n & 255) << 16) | (n & 65280) | (n >>> 16)) >>> 0);
function snap32(u) {
  for (let i = 0; i < u.length; i++) {
    let n = u[i];
    u[i] = lookup[((n >> 3) & 31) | ((n >> 6) & 992) | ((n >> 9) & 31744)];
  }
  return u;
}
function indexed(ctx, w, h) {
  let img = ctx.getImageData(0, 0, w, h);
  snap32(new Uint32Array(img.data.buffer));
  ctx.putImageData(img, 0, 0);
}

export { indexed, pal32, palette, preparePalette, snap32 };
