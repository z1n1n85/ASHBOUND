import { weapons } from "../data/weapons.js";
import { equipment } from "./trade.js";
import { weigh } from "./transfer.js";
import { bagState } from "../state/bag.js";
import { playState } from "../state/play.js";
import { tradeState } from "../state/trade.js";
import { worldState } from "../state/world.js";
import { menu } from "../ui/navigation.js";

const GX = 48,
  GY = 174,
  GS = 76,
  RX = 700;
const pending = () =>
  bagState.items.filter((q) => (bagState.dropping ? q.to === playState.leg + 1 && !q.right : q.right));
const targetName = (q) =>
  !q.equip
    ? worldState.stops[q.to].name
    : q.equip === "ammo"
      ? weapons[q.slot] +
        " ×" +
        (tradeState.purchase?.q.equip === "ammo" && tradeState.purchase.q.slot === q.slot
          ? tradeState.purchase.amount
          : playState.player.ammo[q.slot])
      : "ОРУЖИЕ";
function order(offer) {
  const carried = playState.leg
    ? bagState.items.filter((i) => i.equip)
    : [equipment(0), equipment(4), equipment(5)];
  const next = playState.leg + 1;
  // Only reorder undelivered stops, preserving the respawn point and station identity.
  const remaining = worldState.stops.slice(next).filter((s) => !offer.targets.includes(s));
  worldState.stops.splice(next, worldState.stops.length, ...offer.targets, ...remaining);
  bagState.items = offer.parcels.map((q) => ({ ...q }));
  bagState.items.push(...carried);
  bagState.loadout = true;
  bagState.dropping = false;
  bagState.focus = 0;
  bagState.hand = bagState.drag = null;
  menu("bag");
  weigh();
}
function valid(o, b) {
  if (b.right && !bagState.dropping) return o.right || pending().length < 6;
  return (
    (!b.right || o.to === playState.leg + 1) &&
    b.x >= 0 &&
    b.y >= 0 &&
    b.x + b.w <= 7 &&
    b.y + b.h <= 5 &&
    !bagState.items.some(
      (i) =>
        i !== o &&
        i.right === b.right &&
        b.x < i.x + i.w &&
        b.x + b.w > i.x &&
        b.y < i.y + i.h &&
        b.y + b.h > i.y,
    )
  );
}

export { GS, GX, GY, RX, order, pending, targetName, valid };
