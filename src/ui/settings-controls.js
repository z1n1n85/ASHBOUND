import { setVolume, toggleMusic, toggleSound } from "../features/audio/audio.js";
import { menuState } from "./menu.js";
import { soundState } from "../core/state/sound.js";
import { maxFov, normalFov, setFov, viewState } from "../core/state/view.js";
import { menu } from "../core/transitions.js";

function selectTab(tab) {
  menuState.settingsTab = tab;
  menuState.sliderDrag = null;
  menuState.selection = 0;
}
function back() {
  menu(menuState.previous);
  menuState.selection = menuState.returnSelection;
}
const sliders = [
  {
    name: "УГОЛ ОБЗОРА",
    min: normalFov,
    max: maxFov,
    step: 1,
    unit: "°",
    read: () => viewState.fov,
    set: setFov,
  },
  {
    name: "ОБЩАЯ ГРОМКОСТЬ",
    min: 0,
    max: 100,
    step: 5,
    unit: "%",
    read: () => (soundState.enabled ? soundState.volume : 0),
    set: setVolume,
  },
];
function adjust(row, direction) {
  row.set(row.read() + direction * row.step);
}
export function settingsKey(k, dx, dy) {
  if (k === "back" || k === "pause") return back();
  if (["gunNext", "gunPrev", "bag"].includes(k)) return selectTab(1 - menuState.settingsTab);
  if (!menuState.settingsTab) {
    if (dx || k === "yes") selectTab(1);
    return;
  }
  const count = sliders.length + 1;
  if (dy) menuState.selection = (menuState.selection + dy + count) % count;
  const row = sliders[menuState.selection];
  if (!row) {
    if (k === "yes" || (dx && dx > 0 !== soundState.musicEnabled)) toggleMusic();
    return;
  }
  if (dx) adjust(row, dx);
  if (k === "yes" && menuState.selection === 1) toggleSound();
}

export {selectTab,back,sliders,adjust};
