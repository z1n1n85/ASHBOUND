import { weapons } from "../../content/weapons/weapons.js";
import { evaluatePack } from "./pack.js";
import { max } from "../../shared/math.js";
import { bagState } from "./bag.js";
import { playState } from "../player/play.js";
import { tradeState } from "../trading/trade.state.js";
import { worldState } from "../world/world.js";
import { menu } from "../../core/transitions.js";

const COLS = 4,
  ROWS = 3;
const pending = () =>
  bagState.items.filter((q) => (bagState.dropping ? q.to === bagState.receiver && !q.right : q.right));
const targetName = (q) =>
  !q.equip
    ? worldState.stops[q.to].name
    : q.equip === "ammo"
      ? weapons[q.slot] +
        " ×" +
        (tradeState.purchase?.q.equip === "ammo" && tradeState.purchase.q.slot === q.slot
          ? tradeState.purchase.amount
          : playState.player.ammo[q.slot])
      : q.effect || "ОРУЖИЕ";
export function exceedsCapacity() {
  return bagState.items.reduce((cells, q) => cells + q.w * q.h, 0) > COLS * ROWS;
}
export function previewBonuses() {
  if (!bagState.hand) return bagState.perks;
  const preview = bagState.items.slice();
  if (valid(preview[bagState.focus], bagState.hand)) preview[bagState.focus] = bagState.hand;
  else preview.splice(bagState.focus, 1);
  return evaluatePack(preview);
}
export function weigh() {
  bagState.perks = evaluatePack(bagState.dropped ? [] : bagState.items);
  let a = (bagState.dropped ? [] : bagState.items).filter((o) => !o.right);
  bagState.bagMass = a.reduce((n, i) => n + i.kg, 0);
  bagState.bias =
    a.reduce((n, i) => n + i.kg * (i.x + i.w / 2 - COLS / 2), 0) / max(1, bagState.bagMass) / (COLS / 2);
  bagState.sway =
    a.reduce((n, i) => n + i.kg * (ROWS - i.y - i.h / 2), 0) / max(1, bagState.bagMass) / ROWS;
}
function order(offer) {
  const id = offer.returning ? offer.parcels[0].orderId : playState.run.accepted + 1;
  bagState.beforeOrder = bagState.items.map((q) => ({ ...q }));
  const carried = bagState.items;
  bagState.items = offer.parcels.map((q) => ({ ...q, orderId: id }));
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
    (!b.right || o.to === bagState.receiver) &&
    b.x >= 0 &&
    b.y >= 0 &&
    b.x + b.w <= COLS &&
    b.y + b.h <= ROWS &&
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

export { COLS, ROWS, order, pending, targetName, valid };
