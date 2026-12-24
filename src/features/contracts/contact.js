import { keepers, reaction } from "../../content/stations/keepers.js";
import { dist } from "../../shared/math.js";
import { clear } from "../world/visibility.js";
import { contracts } from "./contracts.js";
import { order } from "../inventory/inventory.js";
import { play } from "../../core/session.js";
import { bagState } from "../inventory/bag.js";
import { menuState } from "../../ui/menu.js";
import { playState } from "../player/play.js";
import { worldState } from "../world/world.js";
import { menu } from "../../ui/navigation.js";

export function nearbyStation() {
  const p = playState.player;
  return worldState.stops.find((s) => s.level === worldState.level && dist(s, p) <= 1.7 && clear(p, s));
}

export function contact(station, received = []) {
  const { run } = playState;
  const person = keepers[station.name];
  const pending = bagState.items.filter((q) => !q.equip);
  const completed = !pending.length && run.accepted === worldState.stops.length &&
    !worldState.stops.some(s => s.returns?.length);
  run.contact = {
    station,
    person,
    received,
    completed,
    line: received.some((q) => q.heart != null) ? "Оно ещё бьётся. Теперь за дверью будет тихо." : received.length ? reaction(person, received) : person.greeting,
    since: playState.time,
    offers: contracts(run.seed, station, worldState.stops),
  };
  menu("contact");
}

export function contactKey(key, step = 0) {
  const { offers, completed } = playState.run.contact;
  if (step && offers.length)
    menuState.selection = (menuState.selection + step + offers.length) % offers.length;
  if (completed && key === "swap") return menu("done");
  const back = key === "back" || key === "pause";
  if (!back && key !== "yes" && key !== "go") return;

  if (!back && offers.length) return order(offers[menuState.selection]);
  play();
}
