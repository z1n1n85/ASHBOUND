import { keepers, reaction } from "../data/keepers.js";
import { dist } from "../engine/math.js";
import { clear } from "../engine/visibility.js";
import { contracts } from "./contracts.js";
import { order } from "./inventory.js";
import { play } from "./run.js";
import { bagState } from "../state/bag.js";
import { menuState } from "../state/menu.js";
import { playState } from "../state/play.js";
import { worldState } from "../state/world.js";
import { menu } from "../ui/navigation.js";

export function nearbyStation() {
  const p = playState.player;
  return worldState.stops.find((s) => s.level === worldState.level && dist(s, p) <= 1.7 && clear(p, s));
}

export function contact(station, received = []) {
  const { leg, run } = playState;
  const person = keepers[station.name];
  const pending = bagState.items.filter((q) => !q.equip);
  const completed = leg === worldState.stops.length - 1;
  run.contact = {
    station,
    person,
    received,
    pending,
    completed,
    line: received.length ? reaction(person, received) : person.greeting,
    since: playState.time,
    offers: pending.length ? [] : contracts(run.seed, leg, station, worldState.stops),
  };
  menu("contact");
}

export function contactKey(key, step = 0) {
  const { offers, completed } = playState.run.contact;
  if (step && offers.length)
    menuState.selection = (menuState.selection + step + offers.length) % offers.length;
  const back = key === "back" || key === "pause";
  if (!back && key !== "yes" && key !== "go") return;
  if (completed) return menu("done");
  if (!back && offers.length) return order(offers[menuState.selection]);
  if (!playState.leg && !bagState.items.length) return menu("menu");
  play();
}
