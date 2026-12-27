import { loadImages } from "../../engine/assets/images.js";
import { sprites, backgrounds, merchants, firearms } from "../../content/sprites.js";
import { species } from "../../content/enemies/enemies.js";
import { bosses } from "../../content/enemies/bosses.js";
import { cargo } from "../../content/items/freight.js";
import { monuments } from "../../content/props/monuments.js";
import { preparePalette } from "../../engine/rendering/palette.js";
import { canvas } from "../../engine/rendering/canvas.js";

export let cover,
  fallen,
  tiles,
  letters,
  beings,
  lords,
  hearts,
  tokens,
  cargoArt,
  lootArt,
  cartridges,
  guns,
  arms,
  portraits,
  knightIcons,
  orb,
  satchel,
  echo,
  cartograph,
  housings,
  monumentImages;
export const tileset = [];

// Preserve the original material downsampling and colour transform. Sprites never use this path.
function material(i) {
  const w = tiles.width / 4,
    h = tiles.height / 4,
    col = i % 4,
    row = Math.floor(i / 4);
  const x = Math.round(col * w),
    y = Math.round(row * h);
  const c = canvas(64, 64).getContext("2d", { willReadFrequently: true });
  c.imageSmoothingQuality = "high";
  c.drawImage(
    tiles,
    x + 4,
    y + 4,
    Math.round((col + 1) * w) - x - 8,
    Math.round((row + 1) * h) - y - 8,
    0,
    0,
    64,
    64,
  );
  const image = c.getImageData(0, 0, 64, 64),
    u = image.data;
  for (let j = 0; j < u.length; j += 4) {
    u[j + 3] = u[j + 3] > 123 ? 255 : 0;
    for (let k = 0; k < 3; k++) u[j + k] = u[j + k] * 0.89 + 9;
  }
  c.putImageData(image, 0, 0);
  return new Uint32Array(c.getImageData(0, 0, 64, 64).data.buffer);
}

// Preserve the original pixel-backed source for nearest-neighbour scaling.
// In Chromium, downscaling a deferred drawImage can sample the atlas differently.
function pixelFrame(source) {
  const { width, height } = source;
  const target = canvas(width, height);
  const pixels = source.getContext("2d").getImageData(0, 0, width, height);
  target.getContext("2d", { willReadFrequently: true }).putImageData(pixels, 0, 0);
  return target;
}

export async function loadArt() {
  const { images, frame } = await loadImages(backgrounds, sprites);
  ({ cover, fallen, tiles, letters } = images);
  const animation = (id, count) => Array.from({ length: count }, (_, i) => frame(id + "-" + i));
  preparePalette();
  beings = species.flatMap((e) => animation("enemies/" + e.id, 2).map(pixelFrame));
  lords = bosses.entries.map((e) => animation("enemies/" + e.id, 2));
  hearts = bosses.entries.map((e) => frame("items/heart-" + e.id));
  tokens = bosses.entries.map((e) => frame("items/relic-" + e.id));
  cargoArt = cargo.entries.map((q) => pixelFrame(frame("items/" + q.id)));
  // Armour was a decoded PNG, unlike the two pixel-backed pickups.
  const armour = new Image();
  armour.src = frame("items/bastion").toDataURL();
  await armour.decode();
  lootArt = [pixelFrame(frame("items/ammo")), pixelFrame(frame("items/health")), armour];
  cartridges = firearms.map((w) => frame("items/ammo-" + w.id));
  guns = [...firearms.map((w) => frame("weapons/" + w.id)), ...animation("hands/fists", 6)];
  arms = [...firearms.map((w) => frame("weapons/icon-" + w.id)), guns[firearms.length]];
  portraits = merchants.map((id) => frame("merchants/portrait-" + id));
  knightIcons = merchants.map((id) => frame("merchants/" + id));
  monumentImages = monuments.entries.map((o) => frame("props/" + o.id));
  orb = frame("effects/orb");
  satchel = frame("items/satchel");
  echo = animation("enemies/echo", 2);
  cartograph = animation("props/cartograph", 6);
  housings = animation("props/terminal", 3);
  for (let i = 0; i < 16; i++) tileset[i] = material(i);
}
