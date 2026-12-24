import { echo, satchel } from "../../generation/artwork/echo.js";
import { cell, center } from "../world/grid.js";
import { dist } from "../../shared/math.js";
import { rand, pick } from "../../shared/random.js";
import { ammoCaps } from "../../content/weapons/weapons.js";
import { bagState as bag } from "../inventory/bag.js";
import { playState as game } from "../player/play.js";
import { worldState as w } from "../world/world.js";
import { addEnemy } from "../enemies/bestiary.js";
import { beginPlacement, weaponItem, ammoItem } from "../trading/trade.js";
import { weigh } from "../inventory/transfer.js";
import { message } from "../../core/session.js";

export function leaveRemains() {
  const p = game.player;
  const protectedSlot = weaponItem(3) ? 3 : p.gun;
  const gear = [...bag.equipment, ...(bag.dropped ? [] : bag.items)].filter(
    (q) => q.equip && q.slot !== protectedSlot && (q.equip !== "ammo" || p.ammo[q.slot]),
  );
  const item = pick(gear),
    coins = item ? 0 : Math.ceil(game.run.coins * 0.2);
  if (!item && !coins) return;
  const count = item?.equip === "ammo" ? p.ammo[item.slot] : 0;
  if (count) p.ammo[item.slot] = 0;
  if (item) {
    const source = bag.equipment.includes(item) ? bag.equipment : bag.items;
    source.splice(source.indexOf(item), 1);
  }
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
