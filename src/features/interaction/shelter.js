import { cell } from "../world/grid.js";
import { dist } from "../../shared/math.js";
import { clear } from "../world/visibility.js";
import { menuState } from "../../ui/menu.js";
import { playState } from "../player/play.js";
import { worldState } from "../world/world.js";

// Prompts and interaction keys must agree, even near an open shelter door.
export function withinReach(kind) {
  if (menuState.mode !== "play") return false;
  const p = playState.player,
    n = cell(p);
  if (worldState.arch.room[n] !== 1 || worldState.zone[n]) return false;
  return worldState.objects.some((o) => o.kind === kind && dist(p, o) <= 1.15 && clear(p, o));
}
