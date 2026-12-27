import { captured, releasePointer } from "../engine/input/pointer.js";
import { chime } from "../features/audio/audio.js";
import { cell } from "../features/world/grid.js";
import { bagState } from "../features/inventory/bag.js";
import { deviceState } from "../features/player/device.js";
import { menuState } from "../ui/menu.js";
import { playState } from "../features/player/play.js";
import { worldState } from "../features/world/world.js";

function release() {
  if (captured()) deviceState.unlockOnNext = true;
  deviceState.mouseFire = deviceState.mouseAim = false;
  releasePointer();
}
function menu(m) {
  menuState.clicks = [];
  menuState.sliderDrag = null;
  menuState.mode = m;
  menuState.selection = 0;
  deviceState.keys.clear();
  release();
  menuState.alertTime = 0;
}
function message(s, time = 2) {
  menuState.alert = s;
  menuState.alertTime = time;
}
function play() {
  menuState.mode = "play";
  deviceState.keys.clear();
  worldState.windHere = worldState.wind[cell(playState.player)];
  playState.lockFire = 0.25;
  bagState.hand = null;
  menuState.selection = 0;
  menuState.alertTime = 0;
  if (bagState.loadout) {
    bagState.loadout = false;
    chime();
  }
}
export { message, play, menu, release };
