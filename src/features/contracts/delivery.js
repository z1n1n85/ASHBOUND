import { payment, credits } from "./payment.js";
import { ammoCaps } from "../../content/weapons/weapons.js";
import { chime } from "../audio/audio.js";
import { min, round } from "../../shared/math.js";
import { contact } from "./contact.js";
import { saveBest } from "../../core/profile.js";
import { ammoItem } from "../trading/trade.js";
import { weigh } from "../inventory/inventory.js";
import { bagState } from "../inventory/bag.js";
import { playState } from "../player/play.js";
import { worldState } from "../world/world.js";
import { play } from "../../core/transitions.js";

function condition(a) {
  return a.reduce((n, q) => n + q.hp, 0) / (100 * a.length);
}
function finishDelivery() {
  bagState.dropping = false;
  play();
  const station = worldState.stops[bagState.receiver];
  const a = bagState.items.filter((i) => i.to === station.id);
  if (a.some((i) => i.heart != null)) station.request = null;
  const delta = payment(a, playState.run.coins);
  playState.run.coins += delta;
  playState.run.receipt = credits(delta);
  for (let q of a) {
    if (q.reply) (station.returns ??= []).push({ ...q.reply, orderId: q.orderId });
    playState.run.delivered++;
    playState.run.quality += q.hp;
  }
  bagState.items = bagState.items.filter((i) => !a.includes(i));
  playState.run.checkpoint = station.id;
  bagState.receiver = null;
  chime();
  bagState.focus = 0;
  playState.player.stability = 100;
  let ratio = condition(a);
  playState.player.ammo = playState.player.ammo.map((n, j) =>
    ammoItem(j) ? min(ammoCaps[j], n + round([3, 10, 3][j] * ratio)) : 0,
  );
  weigh();
  contact(station, a);
  if (playState.run.contact.completed) saveBest();
}
export {finishDelivery,condition};
