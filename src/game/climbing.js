import { hiss, rumble, sound } from "../engine/audio.js";
import { abs, cos, max, min, round } from "../engine/math.js";
import { damageCargo } from "./combat.js";
import { message } from "./run.js";
import { travel } from "./travel.js";
import { playState } from "../state/play.js";
import { transitState } from "../state/transit.js";
import { worldState } from "../state/world.js";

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
    let loss = transitState.misses > 1 ? max(0, min(2, playState.player.hp - 1)) : 0;
    if (transitState.misses > 1) {
      playState.player.hp -= loss;
      damageCargo(2, true);
    }
    message((loss ? "−" + round(loss) + " ОЗ   /   " : "") + "СТРАХОВКА УДЕРЖАЛА", 0.88);
  }
  transitState.climbLock = transitState.climbTime + 0.26;
}

export { climbGoal, climbPos, climbTap, windowSize };
