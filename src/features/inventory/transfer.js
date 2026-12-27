import { withinReach } from "../interaction/shelter.js";
import { contact, nearbyStation } from "../contracts/contact.js";
import { sound } from "../audio/audio.js";
import { pending, weigh } from "./inventory.js";
import { finishDelivery } from "../contracts/delivery.js";
import { message, play, menu } from "../../core/transitions.js";
import { settle } from "../trading/trade.js";
import { bagState } from "./bag.js";
import { menuState } from "../../ui/menu.js";
import { playState } from "../player/play.js";
import { tradeState } from "../trading/trade.state.js";
import { worldState } from "../world/world.js";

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
    const { station, offers } = playState.run.contact;
    if (offers[0].returning) station.returns.shift();
    else {
      station.issued = true;
      playState.run.accepted++;
    }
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
  if (station && bagState.dropped) { message("СНАЧАЛА ВЕРНИТЕ РЮКЗАК"); return true; }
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
  if (!withinReach("cartograph")) return false;
  menuState.mapLevel = worldState.level;
  menuState.cursorX=362;
  menuState.cursorY=360;
  menu("map");
  return true;
}
function closeMap() {
  play();
}

export { closeMap, endBag, openMap, openTerminal };
