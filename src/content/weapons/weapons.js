import { register } from "../registry.js";
import { amber, gold, ice, milk } from "../../engine/rendering/colors.js";

export const arsenal = register(
  "weapon",
  [
    {
      id: "shotgun",
      name: "ДРОБОВИК",
      color: gold,
      kg: 3,
      width: 3,
      price: 24,
      ammo: { name: "КАРТЕЧЬ", pack: 10, cap: 40, price: 7 },
      delay: 0.68,
      shake: 0.11,
      range: 10,
      spread: 0.048,
      vertical: 0.048,
      hits: 2,
      damage: 139,
      falloff: { minimum: 27, distance: 8, angle: 60 },
    },
    {
      id: "carbine",
      name: "КАРАБИН",
      color: ice,
      kg: 2,
      width: 2,
      price: 38,
      ammo: { name: "МАГАЗИН", pack: 40, cap: 150, price: 9 },
      delay: 0.112,
      shake: 0.046,
      range: 21,
      spread: 0.055,
      vertical: 0.014,
      hits: 1,
      damage: 32,
    },
    {
      id: "piercer",
      name: "ПРОБОЙНИК",
      color: amber,
      kg: 2,
      width: 3,
      price: 52,
      ammo: { name: "ИГЛЫ", pack: 8, cap: 30, price: 10 },
      delay: 0.82,
      shake: 0.09,
      range: 32,
      spread: 0.032,
      vertical: 0.01,
      hits: 7,
      damage: 212,
    },
    {
      id: "fists",
      name: "КУЛАКИ",
      color: milk,
      kg: 0,
      width: 0,
      price: 0,
      ammo: null,
      delay: 0.43,
      shake: 0.06,
      range: 1.85,
      spread: 0.73,
      vertical: 0.17,
      hits: 1,
      damage: 38,
    },
  ],
  (w) =>
    w.damage > 0 &&
    w.range > 0 &&
    w.delay > 0 &&
    w.hits > 0 &&
    (!w.ammo || (w.ammo.cap >= w.ammo.pack && w.ammo.pack > 0)),
);
export const weapons = arsenal.entries.map((w) => w.name),
  gunCol = arsenal.entries.map((w) => w.color);
export const ammo = arsenal.entries.flatMap((w) => (w.ammo ? [w.ammo] : []));
export const ammoCaps = ammo.map((a) => a.cap),
  ammoPack = ammo.map((a) => a.pack);
export const lootNames = ["БОЕПРИПАСЫ", "АПТЕЧКА", "БРОНЯ"];
