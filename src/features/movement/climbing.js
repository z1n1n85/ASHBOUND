import { hiss, rumble, sound } from "../audio/audio.js";
import { abs, cos, max, min } from "../../shared/math.js";
import { checkDeath, damageCargo } from "../combat/combat.js";
import { message } from "../../core/session.js";
import { travel } from "./travel.js";
import { playState } from "../player/play.js";
import { transitState } from "./transit.js";
import { worldState } from "../world/world.js";

function climbPos() {
  return 0.5 - 0.48 * cos(transitState.climbPhase);
}
function climbGoal() {
  return [0.55, 0.39, 0.66, 0.48, 0.62][transitState.climb];
}
function windowSize() {
  return 0.21 - transitState.climb * 0.014 + min(2, transitState.misses) * 0.035;
}
function climbTap() {
  if (transitState.climbTime < transitState.climbLock) return;
  if (abs(climbPos() - climbGoal()) <= windowSize()) {
    transitState.climb++;
    transitState.misses = 0;
    sound(260 + transitState.climb * 74, 0.21);
    rumble(60, 0.2);
    message("ЗАЦЕП!", 0.38);
    if (transitState.climb === 5) {
      worldState.anchored = true;
      travel(2);
      return;
    }
  } else {
    transitState.misses++;
    hiss(0.09, 0.08);
    rumble(80, 0.19);
    playState.player.hp = max(0, playState.player.hp - 2);
    if (transitState.misses > 1) damageCargo(2, true);
    if (checkDeath()) return;
    message("СРЫВ   /   −2 ОЗ", 0.88);
  }
  transitState.climbLock = transitState.climbTime + 0.26;
}

export { climbGoal, climbPos, climbTap, windowSize };
