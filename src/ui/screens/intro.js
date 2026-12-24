import { canvas, g } from "../../engine/rendering/canvas.js";
import { grad, rect, path, white, gold, red, ink, ice, milk, grey } from "../../engine/rendering/draw.js";
import { label } from "../../engine/rendering/font.js";
import { rng } from "../../shared/random.js";
import { sound, hiss } from "../../features/audio/audio.js";
import { beings } from "../../generation/artwork/load.js";
import { menuState } from "../menu.js";
import { act } from "../navigation.js";
import { hot, keyName } from "../components/widgets.js";

const captions = [
  ["Над заставой погасла последняя звезда."],
  ["Под чёрным солнцем появились монстры."],
  ["Связанный пеплом сможет поддерживать", "старый уклад для жителей королевства."],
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
export function eclipseStill() {
  eclipse(3);
  return film;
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
function courier(t) {
  // A rear three-quarter view. The seal on the load catches the light from the keep.
  ctx.save();
  ctx.translate(round(12 - t * 1.7), round(sin(t * 1.55)));
  const dark = "#1e1f29",
    steel = "#354256",
    edge = "#586b80",
    rust = "#742f29";
  // Helmet, breathing tube and amber slit.
  shape([51, 58, 50, 37, 56, 25, 66, 21, 80, 22, 89, 27, 93, 37, 93, 47, 89, 57, 79, 63], ink);
  shape([53, 38, 57, 27, 66, 23, 80, 24, 88, 28, 92, 37, 76, 33, 66, 37], steel);
  shape([55, 35, 58, 28, 68, 24, 75, 24, 65, 28, 62, 34], edge);
  shape([58, 30, 66, 23, 80, 23, 88, 27, 92, 36, 87, 29, 80, 25, 65, 25], milk);
  shape([53, 37, 65, 35, 71, 31, 86, 33, 93, 37, 74, 37, 68, 41, 53, 43], dark);
  box(82, 39, 11, 1, gold);
  box(88, 39, 4, 1, milk);
  shape([76, 42, 93, 42, 92, 49, 87, 56, 81, 54], steel);
  shape([93, 42, 96, 44, 91, 55, 86, 57, 90, 51], edge);
  for (let i = 0; i < 3; i++) box(83 + i * 3, 45 + i, 1, 4, ink);
  disc(68, 44, 7, ink);
  disc(68, 44, 5, steel);
  disc(68, 44, 3, dark);
  box(66, 43, 4, 1, ice);
  for (let i = 0; i < 13; i++) {
    let x = round(65 - i * 1.35),
      y = round(46 + i * 0.8);
    disc(x, y, 3, ink);
    disc(x, y, 2, i % 2 ? edge : dark);
  }
  // Trailing scarf.
  for (let x = -15; x < 64; x++) {
    const y = round(59 + sin(x * 0.09 + t * 3) * 4 + (63 - x) * 0.12);
    box(x, y, 1, 8 + round(2 * sin(x * 0.13 + t * 3)), rust);
    box(x, y + 1, 1, 1, red);
  }
  shape([0, 139, 20, 86, 41, 69, 55, 55, 91, 57, 113, 74, 122, 102, 128, 139], ink);
  shape([24, 129, 65, 87, 88, 70, 111, 76, 119, 94, 105, 98, 97, 128], dark);
  shape([44, 57, 66, 54, 83, 56, 94, 53, 91, 65, 103, 71, 92, 82, 72, 72, 46, 74], rust);
  shape([48, 57, 70, 57, 82, 59, 94, 54, 84, 62, 68, 61], red);
  shape([71, 65, 85, 69, 94, 64, 88, 72, 99, 71, 92, 76], ink);
  for (let i = 0; i < 3; i++) {
    const x = 88 + i * 3,
      y = 79 + i * 14;
    shape([x, y, x + 14, y - 6, x + 22, y - 1, x + 32, y + 13, x + 16, y + 11, x + 4, y + 17], ink);
    shape([x + 3, y, x + 14, y - 5, x + 22, y, x + 29, y + 11, x + 17, y + 8, x + 4, y + 14], steel);
    shape([x + 4, y, x + 15, y - 4, x + 21, y + 1, x + 13, y + 1, x + 6, y + 8], edge);
    shape([x + 16, y - 5, x + 23, y, x + 30, y + 11, x + 21, y + 1], milk);
    box(x + 15, y + 4, 2, 2, ink);
  }
  // Reinforced cargo stack and paired locking straps.
  box(19, 54, 48, 15, ink);
  box(22, 56, 42, 8, steel);
  box(28, 57, 20, 5, dark);
  box(51, 58, 7, 1, ice);
  box(8, 66, 78, 69, ink);
  box(11, 69, 59, 64, steel);
  box(14, 72, 53, 54, dark);
  box(16, 74, 49, 50, ink);
  box(72, 69, 10, 57, dark);
  for (let i = 0; i < 8; i++) box(73, 72 + i * 6, 7, 2, steel);
  for (const x of [19, 56]) {
    box(x, 68, 6, 64, "#584941");
    box(x, 68, 1, 61, "#8d7158");
    box(x - 1, 104, 8, 6, edge);
    box(x + 1, 105, 4, 3, ink);
  }
  disc(40, 95, 13, rust);
  disc(40, 95, 11, ink);
  shape([40, 85, 47, 95, 40, 105, 33, 95], gold);
  shape([40, 88, 45, 95, 40, 102, 35, 95], rust);
  box(39, 92, 2, 6, gold);
  ctx.restore();
}

function kingdom(t) {
  const r = rng(43);
  box(0, 0, 320, 132, grad(ctx, 0, 97, [ink, "#354256", "#8a969f", "#c9aa78"]));
  for (let j = 0; j < 90; j++) box(r() * 320, r() * 55, 1, 1, r() < 0.25 ? milk : "#586b80");
  for (let j = 0; j < 40; j++)
    box(
      ((r() * 400 + 400 - t * (2 + r() * 3)) % 400) - 80,
      38 + r() * 41,
      10 + r() * 49,
      1,
      "#35425655",
    );
  for (let z = 0; z < 2; z++) {
    for (let x = 0; x < 320; x++) {
      const a = x - z * t;
      const y = 81 + z * 13 - Math.abs(sin(a / 18)) * 14 - Math.abs(sin((a + 83) / 7)) * 6 - r() * 3;
      box(x, y, 1, 100, z ? "#354256" : "#586b80");
    }
  }
  // The signal travels over the bridge, lighting the houses and finally the beacon.
  ctx.save();
  ctx.translate(round(4 - t), 0);
  for (let i = 0; i < 17; i++) tower(142 + i * 12, round(88 + r() * 12), 5 + floor(r() * 3), "#354256");
  for (const [x, y, w] of [
    [210, 70, 7],
    [227, 58, 9],
    [264, 68, 7],
    [246, 50, 9],
    [234, 74, 7],
    [256, 72, 7],
  ])
    tower(x, y, w, "#1e1f29", t > 3.1 ? gold : null);
  for (let i = 0; i < 27; i++) {
    const x = 156 + i * 6,
      y = round(99 - 16 * sin(i * 0.12) + r() * 11);
    const wall = i % 3 ? "#1e1f29" : "#382e30";
    box(x, y, 9, 38, wall);
    shape([x - 1, y, x + 4, y - 8, x + 10, y], wall);
    const lit = t > 0.8 + i * 0.115;
    for (let j = 0; j < 3; j++)
      if (r() > 0.3 && lit) box(x + 2 + j * 2, y + 2, 1, 3, j % 2 ? gold : milk);
  }
  if (t > 3.15) {
    const f = min(1, (t - 3.15) * 3);
    box(246, 0, 1, 15, ice);
    box(246 - 20 * f, 14, 40 * f, 1, ice);
    disc(246, 14, 2, white);
  }
  box(0, 108, 320, 24, "#354256");
  for (let j = 0; j < 95; j++) box(r() * 316, 109 + r() * 22, 2 + r() * 8, 1, "#586b80");
  for (let i = 0; i < 6; i++) {
    const x = 122 + i * 21;
    box(x, 100, 21, 36, ink);
    disc(x + 10, 118, 8, "#354256");
    box(x + 2, 118, 17, 18, "#354256");
    box(x, 95, 1, 5, ink);
    box(x - 1, 94, 3, 2, t > i * 0.25 ? gold : ink);
  }
  ctx.restore();
  shape([0, 108, 71, 89, 118, 106, 178, 132, 0, 132], ink);
  shape([215, 132, 269, 107, 279, 97, 320, 93, 320, 132], ink);
  tower(309, 68, 10, ink, t > 3.7 ? gold : null);
  courier(t);
  for (let i = 0; i < 62; i++)
    box(
      ((r() * 400 + 400 - t * (4 + r() * 8)) % 400) - 80,
      132 - ((r() * 132 + t * 5) % 132),
      1,
      1,
      i % 4 ? "#8a969f" : gold,
    );
}
const scenes = [eclipse, blackSun, kingdom];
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
  const lines = captions[shot];
  lines.forEach((line, i) =>
    label(line, 640, 624 + 36 * i - 18 * (lines.length - 1), 26, white, "center"),
  );
  g.restore();
  label(keyName("ENTER", "A") + "   ПРОПУСТИТЬ", 1220, 680, 16, grey, "right");
  hot(0, 0, 1280, 720, () => act("yes"));
}
