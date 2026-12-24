import { weapons } from "../../content/weapons/weapons.js";
import { weigh } from "./transfer.js";
import { bagState } from "./bag.js";
import { playState } from "../player/play.js";
import { tradeState } from "../trading/trade.state.js";
import { worldState } from "../world/world.js";
import { menu } from "../../ui/navigation.js";

const COLS = 4, ROWS = 3;
const GX = 48,
  GY = 174,
  GS = 99,
  RX = 700;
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

export { COLS, ROWS, GS, GX, GY, RX, order, pending, targetName, valid };
