import { canvas, g } from "../engine/canvas.js";
import { grad, rect, path, white, gold, red, ink, ice, milk, grey } from "../engine/draw.js";
import { label } from "../engine/font.js";
import { rng } from "../engine/random.js";
import { sound, hiss } from "../engine/audio.js";
import { beings, cargoArt } from "../art/load.js";
import { menuState } from "../state/menu.js";
import { act } from "./navigation.js";
import { hot, keyName } from "./widgets.js";

const captions = [
  "Над заставой погасла последняя звезда.",
  "Под чёрным солнцем появились монстры.",
  "На печати отправителя стояло твоё имя.",
];
const film = canvas(320, 132),
  ctx = film.getContext("2d");
const { round, cos, sin, PI, min, max, floor } = Math;
const box = (x, y, w, h, c) => rect(x, y, w, h, c, ctx);
const shape = (coords, c) => path(coords, c, ctx);
function disc(x, y, r, c) {
  for (let dy = -r; dy <= r; dy++) {
    let w = round(Math.sqrt(r * r - dy * dy));
    box(x - w, y + dy, w * 2 + 1, 1, c);
  }
}
function tower(x, y, w, shade, lit) {
  box(x - w, y, w * 2, 160, shade);
  shape([x - w - 2, y, x, y - w * 2.7, x + w + 2, y], shade);
  box(x, y - w * 4, 1, w * 3, shade);
  for (let h of [0, 6, 25]) box(x - w - 2, y + h, w * 2 + 4, 2, shade);
  if (lit) for (let k = -1; k <= 1; k++) box(x + k * 3, y + 10, 1, 7 - (k ? 2 : 0), lit);
}
function eclipse(t) {
  const r = rng(14);
  box(0, 0, 320, 132, grad(ctx, 0, 125, ["#12151d", "#492727", "#a34832", "#eacf9b"]));
  for (let j = 0; j < 125; j++) box(r() * 320, r() * 70, 1, 1, r() < 0.25 ? milk : "#80664d");
  disc(203, 53, 43, "#a34832");
  disc(203, 53, 41, red);
  disc(203, 53, 39, gold);
  disc(197 + t * 1.35, 50, 38, ink);
  for (let j = 0; j < 105; j++) {
    const u = r() * 4 + 1;
    box(((r() * 360 + 360 - u * t) % 360) - 40, 46 + r() * 57, 4 + r() * 35, 1, "#342d2e68");
  }
  for (let z = 1; z <= 3; z++) {
    let x = -6 - z * z * t * 0.82;
    while (x < 380) {
      const w = 4 + floor(8 * r());
      tower(
        x,
        76 + z * 13 + floor(r() * 24),
        w,
        ["", "#74342b", "#342d2e", ink][z],
        z === 3 ? "#a34832" : null,
      );
      x += w * 1.9 + r() * 12;
    }
  }
  for (let j = 0; j < 3; j++) tower(50 + j * 22 - t * 7, 62 + Math.abs(j - 1) * 25, 12, ink, red);
  const u = min(1, t / 3.95),
    x = 263 - u * 151,
    y = 6 + u * u * 100;
  for (let j = 0; j < 34; j++) {
    const v = u - j * 0.005;
    if (v > 0 && t < 4 + j * 0.009)
      box(263 - v * 151, 6 + v * v * 100, 3, 2, j < 6 ? white : j < 16 ? gold : red);
  }
  if (t < 4) disc(round(x), round(y), 2, white);
  if (t > 3.95 && t < 4.6) {
    ctx.globalAlpha = (4.6 - t) * 1.22;
    box(0, 0, 320, 132, gold);
    ctx.globalAlpha = 1;
  }
}
// The last star has fallen. The eclipsed disc is now the only light.
function blackSun(t) {
  const r = rng(71);
  box(0, 0, 320, 132, grad(ctx, 0, 104, [ink, "#742f29", red, "#742f29", ink]));
  for (let i = 0; i < 180; i++) {
    const a = r() * PI * 2,
      length = 34 + r() ** 4 * 16 + sin(t * 3 + a * 8) * 2;
    for (let d = 31; d < length; d++)
      box(160 + cos(a) * d, 38 + sin(a) * d, 1, 1, d > 36 ? "#d75e3b88" : gold);
  }
  disc(160, 38, 33, red);
  disc(160, 38, 31, gold);
  disc(160, 38, 29, ink);
  for (let i = 0; i < 55; i++)
    box(((r() * 360 + 360 - t * (1 + r() * 4)) % 360) - 40, 47 + r() * 42, 9 + r() * 31, 1, "#382e3066");
  // A breach between two halves of the outpost.
  for (const side of [-1, 1]) {
    for (let i = 0; i < 9; i++)
      tower(160 + side * (47 + 15 * i), 88 - i * 3 + r() * 15, 4 + floor(r() * 5), "#382e30");
    const x = 160 + side * 137;
    tower(x, 51, 13, ink, red);
    tower(x - side * 18, 66, 7, ink);
    box(x - 41, 74, 79, 42, ink);
    for (let k = -4; k <= 4; k++) box(x + k * 9, 70, 6, 6, ink);
    for (let k = 0; k < 23; k++) box(x + side * (k - 16), 26 + k, 2, 2, ink);
  }
  box(0, 100, 320, 32, ink);
  for (let i = 0; i < 150; i++)
    box(r() * 320, 98 + r() * 31, 1 + r() * 12, 1, r() < 0.25 ? "#742f29" : "#382e30");
  // Beasts resolve through the ash in staggered silhouettes.
  for (const [id, x, y, height, delay] of [
    [14, 160, 119, 84, 0.05],
    [8, 69, 126, 56, 0.65],
    [8, 251, 125, 61, 1.1],
  ]) {
    const u = min(1, max(0, (t - delay) / 1.65));
    if (!u) continue;
    const roar = t > 3.1 + delay * 0.35 && t < 4.2 + delay * 0.35;
    const creature = beings[id + Number(roar)];
    const h = round(height * (0.84 + 0.16 * u)),
      w = round((h * creature.width) / creature.height);
    ctx.save();
    ctx.globalAlpha = u;
    ctx.translate(x, y);
    if (x > 160) ctx.scale(-1, 1);
    ctx.drawImage(creature, -round(w / 2), -h, w, h);
    ctx.restore();
  }
  for (let i = 0; i < 90; i++) {
    const y = 95 + r() * 37;
    box(
      ((r() * 400 + t * (3 + r() * 7)) % 400) - 80,
      y,
      10 + r() * 56,
      1,
      y < 114 ? "#742f2933" : "#0a0b1066",
    );
  }
  for (let x = 0; x < 320; x += 3) box(x, 130 - r() * 5, 4, 8, ink);
}
function imprint(t) {
  box(0, 0, 320, 132, grad(ctx, 0, 132, ["#0a0b10", "#28414a", "#0a0b10"]));
  for (let i = 0; i < 320; i += 8) box(i, 0, 1, 132, "#12151d88");
  for (let i = 0; i < 132; i += 8) box(0, i, 320, 1, "#12151d88");
  for (let x of [18, 297])
    for (let i = 0; i < 21; i++) box(x, 6 + i * 6, 5, 3, i < t * 5 ? ice : "#364257");
  for (let x of [39, 244])
    for (let j = 0; j < 7; j++)
      box(x, 53 + j * 4, 12 + round(sin(j * 2 + t * 3) * 7) + 11, 1, j === 3 ? ice : "#3f7584");
  disc(160, 66, 62, ink);
  for (let i = 0; i < 3; i++) {
    const r = 57 - i * 8,
      a = t * (i === 1 ? -0.61 : 0.28);
    for (let k = 0; k < 160; k++) {
      let u = (k * PI) / 80 + a;
      box(160 + cos(u) * r, 66 + sin(u) * r, 2, k % 10 ? 1 : 3, i === 1 ? gold : ice);
    }
    for (let j = 0; j < 3; j++) {
      let v = a + (j * PI * 2) / 3,
        w = v + (PI * 2) / 3;
      path(
        [160 + r * cos(v), 66 + r * sin(v), 160 + r * cos(w), 66 + r * sin(w)],
        i === 0 ? "#3f7584" : "#604f44",
        ctx,
        1,
      );
    }
  }
  disc(160, 66, 31, ink);
  ctx.drawImage(cargoArt[2], 135, 40, 50, 53);
  const y = round((t * 42) % 132);
  box(28, y, 264, 1, ice);
  box(28, y - 4, 264, 4, "#78c2d124");
}
const scenes = [eclipse, blackSun, imprint];
export function intro() {
  const elapsed = menuState.introTime,
    shot = min(2, floor(elapsed / 5)),
    t = elapsed - shot * 5;
  if (menuState.shot !== shot) {
    menuState.shot = shot;
    sound([72, 49, 110][shot], 2.7, "triangle", 0.13, 32);
    if (shot === 1) hiss(0.8, 0.06);
  }
  ctx.imageSmoothingEnabled = false;
  scenes[shot](t);
  if (shot < 2)
    for (let i = 0; i < 54; i++)
      box(
        (i * 97 + t * 12) % 320,
        132 - ((i * 47 + t * (5 + (i % 13))) % 132),
        1,
        1,
        i % 3 ? red : gold,
      );
  rect(0, 0, 1280, 720, ink);
  g.save();
  g.imageSmoothingEnabled = false;
  g.globalAlpha = max(0, min(1, t * 3, (5 - t) * 3));
  g.drawImage(film, 0, 48, 1280, 528);
  for (let i = 48; i < 576; i += 4) rect(0, i, 1280, 1, "#0a0b1033");
  label(captions[shot], 640, 624, 26, white, "center");
  g.restore();
  label(keyName("ENTER", "A") + "   ПРОПУСТИТЬ", 1220, 680, 16, grey, "right");
  hot(0, 0, 1280, 720, () => act("yes"));
}
