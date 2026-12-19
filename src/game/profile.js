import { max, round } from "../engine/math.js";
import { playState } from "../state/play.js";
import { profileState } from "../state/profile.js";
import { soundState } from "../state/sound.js";

try {
  profileState.best = Number(localStorage.getItem("mgBestUntimed")) || 0;
  soundState.enabled = localStorage.getItem("mgSound") !== "0";
} catch {}
function score() {
  return max(
    0,
    round(
      (playState.run.quality / max(1, playState.run.delivered)) * 100 +
        playState.run.kills * 30 -
        300 * playState.run.deaths,
    ),
  );
}
function saveBest() {
  profileState.best = max(profileState.best, score());
  try {
    localStorage.setItem("mgBestUntimed", profileState.best);
  } catch {}
}

export { saveBest, score };
