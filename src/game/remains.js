import { echo, satchel } from "../art/echo.js";
import { cell, center } from "../engine/grid.js";
import { dist } from "../engine/math.js";
import { rand, pick } from "../engine/random.js";
import { ammoCaps } from "../data/weapons.js";
import { bagState as bag } from "../state/bag.js";
import { playState as game } from "../state/play.js";
import { worldState as w } from "../state/world.js";
import { addEnemy } from "./bestiary.js";
import { beginPlacement, weaponItem, ammoItem } from "./trade.js";
import { weigh } from "./transfer.js";
import { message } from "./run.js";

export function leaveRemains() {
  const p = game.player;
  const protectedSlot = weaponItem(4) ? 4 : p.gun;
  const gear = bag.items.filter(
    (q) => q.equip && q.slot !== protectedSlot && (q.equip !== "ammo" || p.ammo[q.slot]),
  );
  const item = pick(gear),
    coins = item ? 0 : Math.ceil(game.run.coins * 0.2);
  if (!item && !coins) return;
  const count = item?.equip === "ammo" ? p.ammo[item.slot] : 0;
  if (count) p.ammo[item.slot] = 0;
  if (item) bag.items.splice(bag.items.indexOf(item), 1);
  game.run.coins -= coins;
  const cache = {
    kind: "cache",
    art: satchel,
    size: 0.72,
    x: p.x,
    y: p.y,
    z: p.z || 0,
    item,
    count,
    coins,
    name: item?.name || coins + " КР",
  };
  w.objects.push(cache);
  if (rand() < 0.35) {
    const n = w.arch.spawnClear.findIndex(
      (v, i) =>
        v &&
        !w.arch.ramp[i] &&
        !w.arch.deck[i] &&
        dist(p, center(i)) <= 5 &&
        !w.enemies.some((e) => dist(e, center(i)) < 1.2),
    );
    if (n >= 0) addEnemy({ ...center(n), frames: echo, echo: true }, 1);
  }
  return cache;
}
export function recover(o) {
  const q = o.item,
    p = game.player;
  if (q) {
    const ammo = q.equip === "ammo";
    const stored = ammo ? ammoItem(q.slot) : q.equip === "gun" ? weaponItem(q.slot) : null;
    if (!stored) return beginPlacement({ ...q, right: true }, 0, o.count, o);
    if (ammo) {
      const amount = Math.min(ammoCaps[q.slot] - p.ammo[q.slot], o.count);
      p.ammo[q.slot] += amount;
      o.count -= amount;
      weigh();
      if (o.count) return message("ОСТАЛОСЬ В СУМКЕ   /   " + o.count);
    }
    stored.hp = Math.min(100, stored.hp + q.hp);
  } else game.run.coins += o.coins;
  message("ВОЗВРАЩЕНО   /   " + o.name.toUpperCase());
  w.objects.splice(w.objects.indexOf(o), 1);
}
