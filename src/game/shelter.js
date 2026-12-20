import { cell } from "../engine/grid.js";
import { dist } from "../engine/math.js";
import { clear } from "../engine/visibility.js";
import { menuState } from "../state/menu.js";
import { playState } from "../state/play.js";
import { worldState } from "../state/world.js";

// Prompts and interaction keys must agree, even near an open shelter door.
export function withinReach(kind) {
  if (menuState.mode !== "play") return false;
  const p = playState.player,
    n = cell(p);
  if (worldState.arch.room[n] !== 1 || worldState.zone[n]) return false;
  return worldState.objects.some((o) => o.kind === kind && dist(p, o) <= 1.15 && clear(p, o));
}
