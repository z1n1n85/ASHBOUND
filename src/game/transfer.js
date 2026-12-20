import { contact, nearbyStation } from "./contact.js";
import { sound } from "../engine/audio.js";
import { clamp, floor, max, min } from "../engine/math.js";

import { GS, GX, GY, RX, pending, targetName, valid } from "./inventory.js";
import { evaluatePack } from "./pack.js";
import { finishDelivery, message, play } from "./run.js";
import { settle } from "./trade.js";
import { bagState } from "../state/bag.js";
import { deviceState } from "../state/device.js";
import { menuState } from "../state/menu.js";
import { playState } from "../state/play.js";
import { tradeState } from "../state/trade.js";
import { worldState } from "../state/world.js";
import { menu } from "../ui/navigation.js";

export function packBonuses(items) {
  const purchase = tradeState.purchase;
  const ammo = playState.player.ammo;
  if (purchase?.q.equip !== "ammo") return evaluatePack(items, ammo);
  // A new pouch has stock on the packing table, before the transaction settles.
  const preview = ammo.slice();
  preview[purchase.q.slot] += purchase.amount;
  return evaluatePack(items, preview);
}
function weigh() {
  bagState.perks = packBonuses(bagState.items);
  let a = bagState.items.filter((o) => !o.right);
  bagState.bagMass = a.reduce((n, i) => n + i.kg, 0);
  bagState.bias = a.reduce((n, i) => n + i.kg * (i.x + i.w / 2 - 3.5), 0) / max(1, bagState.bagMass) / 3;
  bagState.sway = a.reduce((n, i) => n + i.kg * (5 - i.y - i.h / 2), 0) / max(1, bagState.bagMass) / 5;
}
function selectItem() {
  if (!bagState.hand) {
    let q = bagState.items[bagState.focus];
    if (!q) return;
    bagState.hand = { ...q };
    if (q.right && !bagState.dropping) {
      bagState.hand.right = false;
      bagState.hand.x = bagState.hand.y = 0;
    } else if (bagState.dropping && q.to === bagState.receiver) bagState.hand.right = !q.right;
    menuState.alertTime = 0;
    return;
  }
  let i = bagState.items[bagState.focus];
  if (!valid(i, bagState.hand)) {
    message(
      bagState.hand.right && !bagState.dropping
        ? "НА СТОЛЕ НЕТ МЕСТА"
        : bagState.hand.right && i.equip
          ? "СНАРЯЖЕНИЕ НУЖНО ОСТАВИТЬ В РЮКЗАКЕ"
          : bagState.hand.right && i.to !== bagState.receiver
            ? "ДРУГОЙ ПОЛУЧАТЕЛЬ  /  " + targetName(i).toUpperCase()
            : "МЕСТО ЗАНЯТО",
      1.8,
    );
    sound(90, 0.12);
    return;
  }
  Object.assign(i, bagState.hand);
  bagState.hand = bagState.drag = null;
  menuState.alertTime = 0;
  weigh();
  sound(280, 0.1);
  let a = pending();
  if (a.length) bagState.focus = bagState.items.indexOf(a[0]);
}
function rotate() {
  if (!bagState.hand) selectItem();
  if (!bagState.hand) return;
  bagState.hand.turn = ((bagState.hand.turn || 0) + 1) % 4;
  [bagState.hand.w, bagState.hand.h] = [bagState.hand.h, bagState.hand.w];
  bagState.hand.x = min(7 - bagState.hand.w, bagState.hand.x);
  bagState.hand.y = min(5 - bagState.hand.h, bagState.hand.y);
}
function pointGrid(x, y) {
  y -= menuState.slideY;
  if (!bagState.hand || y < GY || y >= GY + 5 * GS) return false;
  let X = x >= RX ? RX : GX;
  if (x < X || x >= X + GS * 7) return false;
  bagState.hand.right = X === RX;
  let u = (x - X) / GS,
    v = (y - GY) / GS;
  bagState.hand.x = clamp(floor(u - (bagState.drag?.dx || 0)), 0, 7 - bagState.hand.w);
  bagState.hand.y = clamp(floor(v - (bagState.drag?.dy || 0)), 0, 5 - bagState.hand.h);
  return true;
}
function pickFromGrid(j, x, y) {
  bagState.focus = j;
  let i = bagState.items[j];
  selectItem();
  bagState.drag = {
    x: deviceState.mouseX,
    y: deviceState.mouseY,
    dx: i.right && !bagState.dropping ? 0 : (deviceState.mouseX - x) / GS,
    dy: i.right && !bagState.dropping ? 0 : (deviceState.mouseY - menuState.slideY - y) / GS,
  };
}
function endBag(cancel = false) {
  if (bagState.hand) {
    bagState.hand = bagState.drag = null;
    menuState.alertTime = 0;
    return;
  }
  if (cancel && tradeState.purchase) {
    settle(true);
    return;
  }
  if (cancel && bagState.dropping) {
    for (let q of bagState.items) Object.assign(q, q.home);
    bagState.dropping = false;
    bagState.receiver = null;
    weigh();
    play();
    return;
  }
  if (cancel && bagState.loadout) return menu("cancelLoad");
  if (pending().length) {
    message(
      bagState.dropping ? "ПЕРЕНЕСИТЕ ВСЕ ПОСЫЛКИ ЭТОГО АДРЕСАТА" : "УЛОЖИТЕ ВСЕ ПРЕДМЕТЫ В РЮКЗАК",
      2,
    );
    sound(88, 0.2);
    return;
  }
  if (tradeState.purchase) {
    settle(false);
    return;
  }
  if (bagState.loadout) {
    playState.run.accepted++;
    bagState.beforeOrder = null;
  }
  if (bagState.dropping) finishDelivery();
  else play();
}
export function declineOrder() {
  if (!bagState.beforeOrder) return;
  bagState.items = bagState.beforeOrder;
  bagState.beforeOrder = bagState.hand = bagState.drag = null;
  bagState.loadout = false;
  bagState.focus = 0;
  weigh();
  playState.run.declined++;
  contact(playState.run.contact.station);
}
function openTerminal() {
  const station = nearbyStation();
  if (!station) return false;
  const k = station.id;
  playState.run.checkpoint = k;
  if (!bagState.items.some((q) => !q.equip && q.to === k)) {
    contact(station);
    return true;
  }
  bagState.receiver = station.id;
  bagState.dropping = true;
  bagState.loadout = false;
  for (let i of bagState.items)
    i.home = { turn: i.turn || 0, x: i.x, y: i.y, w: i.w, h: i.h, right: false };
  bagState.hand = bagState.drag = null;
  bagState.focus = bagState.items.findIndex((q) => q.to === bagState.receiver);
  menu("bag");
  return true;
}
function openMap() {
  if (!["play", "contact"].includes(menuState.mode) || !nearbyStation()) {
    if (menuState.mode === "play") message("КАРТА ДОСТУПНА У ТЕРМИНАЛА");
    return;
  }
  menuState.fromMap = menuState.mode;
  menuState.mapSelection = menuState.selection;
  menuState.mapLevel = worldState.level;
  bagState.drag = null;
  menu("map");
}
function closeMap() {
  if (menuState.fromMap === "contact") {
    menu("contact");
    menuState.selection = menuState.mapSelection;
  } else play();
}

export { closeMap, endBag, openMap, openTerminal, pickFromGrid, pointGrid, rotate, selectItem, weigh };
