import { max, round } from "../shared/math.js";
import { playState } from "../features/player/play.js";
import { profileState } from "./state/profile.js";
import { soundState } from "./state/sound.js";
import { viewState, normalFov, maxFov } from "./state/view.js";

export function loadProfile() {
  try {
    profileState.best = Number(localStorage.getItem("mgBestUntimed")) || 0;
    soundState.enabled = localStorage.getItem("mgSound") !== "0";
    soundState.musicEnabled = localStorage.getItem("ashMusic") !== "0";
    const volume = Number(localStorage.getItem("ashVolume"));
    if (Number.isInteger(volume) && volume > 0 && volume <= 100) soundState.volume = volume;
    const fov = Number(localStorage.getItem("ashFov"));
    if (Number.isInteger(fov) && fov >= normalFov && fov <= maxFov) viewState.fov = fov;
  } catch {}
}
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
    localStorage.setItem("mgBestUntimed", String(profileState.best));
  } catch {}
}

export { saveBest, score };
