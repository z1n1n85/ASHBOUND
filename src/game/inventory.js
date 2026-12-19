import { goods } from "../data/freight.js";
import { weapons } from "../data/weapons.js";
import { reseed } from "../engine/random.js";
import { shuffle } from "./routes.js";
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
function order() {
  reseed(playState.run.seed + playState.leg * 7879 + 331);
  let w = shuffle([...goods]),
    a = 3;
  let m = 0,
    area = 0;
  // Every shipment offers a possible base bonus.
  let first = w.findIndex((row) => row[3] >= 10);
  [w[first], w[0]] = [w[0], w[first]];
  let carried = playState.leg
    ? bagState.items.filter((i) => i.equip)
    : [equipment(0), equipment(4), equipment(5)];
  bagState.items = [];
  for (let [name, b, h, kg, fragile] of w) {
    if (area + b * h > 16 || m + kg > 33) continue;
    bagState.items.push({
      name,
      w: b,
      h,
      kg,
      fragile,
      to: playState.leg + 1 + (bagState.items.length % 2),
      hp: 100,
      x: 0,
      y: 0,
      right: true,
    });
    m += kg;
    area += b * h;
    if (bagState.items.length === a) break;
  }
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
