import { bagState } from "./bag.js";
import { weigh } from "./inventory.js";
import { playState } from "../player/play.js";
import { worldState } from "../world/world.js";
import { message } from "../../core/transitions.js";
import { dist } from "../../shared/math.js";
import { clear } from "../world/visibility.js";

export function togglePack() {
  const p = playState.player;
  if (playState.fall > 0) return;
  if (bagState.dropped) {
    const o = bagState.dropped;
    if (
      o.level !== worldState.level ||
      dist(p, o) > 1.7 ||
      Math.abs((p.z || 0) - o.z) > 0.55 ||
      !clear(p, o)
    )
      return message("РЮКЗАК ОСТАЛСЯ НА МАРШРУТЕ");
    const index = worldState.objects.indexOf(o);
    if (index >= 0) worldState.objects.splice(index, 1);
    bagState.dropped = null;
    weigh();
    return message("РЮКЗАК НАДЕТ");
  }
  const o = {
    kind: "backpack",
    name: "Рюкзак",
    size: 0.72,
    x: p.x,
    y: p.y,
    z: p.z || 0,
    level: worldState.level,
  };
  bagState.dropped = o;
  worldState.objects.push(o);
  weigh();
  message("РЮКЗАК СНЯТ / B — ПОДОБРАТЬ");
}
