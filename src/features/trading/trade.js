import { ammoNames, costs, medkit, stock } from "../../content/stations/merchants.js";
import { arsenal, ammoCaps, ammoPack, weapons } from "../../content/weapons/weapons.js";
import { chime, sound } from "../audio/audio.js";
import { withinReach } from "../interaction/shelter.js";
import { floor, max, min } from "../../shared/math.js";
import { message, play, menu } from "../../core/transitions.js";
import { selectItem } from "../inventory/placement.js";
import { weigh } from "../inventory/inventory.js";
import { bagState } from "../inventory/bag.js";
import { menuState } from "../../ui/menu.js";
import { playState } from "../player/play.js";
import { tradeState } from "./trade.state.js";
import { worldState } from "../world/world.js";

const weaponItem = (k) =>
  k === 3
    ? { equip: "fists", slot: 3, hp: 100 }
    : bagState.equipment.find((q) => q.equip === "gun" && q.slot === k && !q.right);
const ammoItem = (k) => bagState.equipment.find((q) => q.equip === "ammo" && q.slot === k && !q.right);
function equipment(row) {
  if (row === 3) return { equip: "fists", slot: 3, name: weapons[3], hp: 100, kg: 0, w: 0, h: 0 };
  let ammo = row >= weapons.length,
    k = ammo ? row - weapons.length : row;
  return {
    equip: ammo ? "ammo" : "gun",
    slot: k,
    name: ammo ? ammoNames[k] : weapons[k],
    contentId: arsenal.entries[k].id,
    kg: ammo ? 1 : arsenal.entries[k].kg,
    w: ammo ? 1 : arsenal.entries[k].width,
    h: 1,
    x: 0,
    y: 0,
    right: true,
    hp: 100,
  };
}
function normalizeGun() {
  if (weaponItem(playState.player.gun)) return;
  playState.player.gun = [0, 1, 2].find((k) => weaponItem(k)) ?? 3;
}
export function merchantIndex() {
  const p = playState.player;
  return (
    worldState.objects
      ?.filter((o) => o.kind === "warden")
      .sort((a, b) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y))[0]?.figure ??
    1
  );
}
function atWarden() {
  return withinReach("warden");
}
function shopOpen(row = 0) {
  tradeState.discussion = false;
  menu("shop");
  menuState.selection = row;
  playState.lockFire = 0.3;
  sound(130, 0.6, "triangle", 0.08, 80);
}
function offer(index) {
  const row = stock[merchantIndex()][index];
  if (row === medkit) {
    const amount = min(medkit.healing, 100 - playState.player.hp);
    return { q: medkit, price: medkit.price, amount, unavailable: amount <= 0 };
  }
  let q = equipment(row),
    ammo = q.equip === "ammo",
    k = q.slot,
    existing = ammo ? ammoItem(k) : weaponItem(k);
  let amount = ammo ? min(ammoCaps[k] - playState.player.ammo[k], ammoPack[k]) : 0;
  let repair = false;
  let unavailable = existing && !repair && !amount;
  let price = repair
    ? max(1, Math.ceil((100 - existing.hp) * 0.09))
    : ammo
      ? Math.ceil((costs[row] * amount) / ammoPack[k])
      : costs[row];
  if (!repair && [2, 1, 0][merchantIndex()] === row) price = floor(price * 0.8);
  return { q, ammo, k, existing, amount, repair, unavailable, price };
}
function transact(row) {
  let { q, ammo, k, existing, amount, repair, unavailable, price } = offer(row);
  if (q === medkit && unavailable) return message("ЗДОРОВЬЕ ПОЛНОЕ");
  if (unavailable) return message(ammo ? "ПОДСУМОК ПОЛОН" : "УЖЕ В СНАРЯЖЕНИИ");
  if (price > playState.run.coins)
    return message("НЕ ХВАТАЕТ  " + (price - playState.run.coins) + "  КР");
  if (q === medkit) {
    playState.run.coins -= price;
    playState.player.hp += amount;
    message("АПТЕЧКА   +" + amount);
    chime();
    return;
  }
  if (existing) {
    playState.run.coins -= price;
    if (repair) existing.hp = 100;
    else {
      playState.player.ammo[k] += amount;
      weigh();
    }
    message(repair ? "ЗАКЛЁПКИ СНОВА ДЕРЖАТ" : "В СТОПКУ   +" + amount);
    chime();
    return;
  }
  tradeState.returnRow = row;
  beginPlacement(q, price, amount, null);
}
function beginPlacement(q, price, amount, loot) {
  if (q.equip === "gun" || q.equip === "ammo") {
    bagState.equipment.push({ ...q, right: false });
    playState.run.coins -= price;
    if (q.equip === "ammo") playState.player.ammo[q.slot] += amount;
    else playState.player.gun = q.slot;
    if (loot) {
      const index = worldState.objects.indexOf(loot);
      if (index >= 0) worldState.objects.splice(index, 1);
    }
    weigh();
    chime();
    message(q.name + " / СНАРЯЖЕНИЕ");
    return;
  }
  if (bagState.dropped) return message("СНАЧАЛА ВЕРНИТЕ РЮКЗАК");
  tradeState.purchase = { q, price, amount, loot, snapshot: bagState.items.map((i) => ({ ...i })) };
  bagState.items.push(q);
  bagState.focus = bagState.items.length - 1;
  bagState.loadout = bagState.dropping = false;
  bagState.hand = bagState.drag = null;
  menu("bag");
  selectItem();
}
function settle(cancel) {
  let { q, price, amount, loot, snapshot } = tradeState.purchase;
  tradeState.purchase = null;
  if (cancel) bagState.items = snapshot;
  else {
    playState.run.coins -= price;
    if (q.equip === "ammo") playState.player.ammo[q.slot] += amount;
    else if (q.equip === "gun") playState.player.gun = q.slot;
    if (loot) {
      let j = worldState.objects.indexOf(loot);
      if (j >= 0) worldState.objects.splice(j, 1);
    }
    chime();
  }
  bagState.focus = 0;
  weigh();
  normalizeGun();
  if (loot) {
    play();
    if (!cancel) message(q.name + (q.effect ? "   /   " + q.effect : amount ? "   +" + amount : ""));
  } else {
    shopOpen(tradeState.returnRow);
    if (!cancel) message(q.name + "   /   В РЮКЗАКЕ");
  }
}
function shopKey(k, dx, dy) {
  if (k === "back" || k === "pause") {
    if (tradeState.discussion) tradeState.discussion = false;
    else play();
    return;
  }
  if (k === "swap") {
    tradeState.discussion = !tradeState.discussion;
    menuState.alertTime = 0;
    if (tradeState.discussion) playState.run.heard[merchantIndex()] = true;
    return;
  }
  if (tradeState.discussion) {
    if (k === "yes" || k === "go") tradeState.discussion = false;
    return;
  }
  if (dx || dy) {
    const rows = stock[merchantIndex()].length;
    menuState.selection = (menuState.selection + dy + dx + rows) % rows;
    menuState.alertTime = 0;
  }
  if (k === "yes" || k === "go") transact(menuState.selection);
}

export {
  ammoItem,
  atWarden,
  beginPlacement,
  equipment,
  normalizeGun,
  offer,
  settle,
  shopKey,
  shopOpen,
  transact,
  weaponItem,
};
