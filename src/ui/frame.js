import { contactScreen } from "./screens/contact.js";
import { intro } from "./screens/intro.js";
import { damageNotices } from "./hud/damage.js";
import { canvas, el, g } from "../engine/rendering/canvas.js";
import { followHeading } from "../shared/compass.js";
import { under } from "./input.js";
import { clamp, floor } from "../shared/math.js";
import { indexed } from "../engine/rendering/palette.js";
import { renderWorld } from "../features/world/render.js";
import { bagState } from "../features/inventory/bag.js";
import { deviceState } from "../features/player/device.js";
import { menuState } from "./menu.js";
import { playState } from "../features/player/play.js";
import { sceneState } from "../features/world/scene.js";
import { soundState } from "../core/state/sound.js";
import { viewState } from "../core/state/view.js";
import { tradeState } from "../features/trading/trade.state.js";
import { worldState } from "../features/world/world.js";
import { radar } from "./hud/radar.js";
import { hud } from "./hud/hud.js";
import { bag } from "./screens/inventory.js";
import { mapScreen } from "./screens/map.js";
import { title } from "./screens/menu.js";
import { result } from "./screens/screens.js";
import { settingsScreen } from "./screens/settings.js";
import { shopScreen } from "./screens/trade.js";

let sceneKey = "";
let lastMode, slideTime, underlay;
function slidePanel(dt) {
  const mode = menuState.mode === "cancelLoad" ? "bag" : menuState.mode;
  const panel = mode === "map" || mode === "bag";
  if (mode !== lastMode) {
    lastMode = mode;
    slideTime = 0;
    if (panel) {
      underlay ??= canvas(1280, 720);
      underlay.getContext("2d").drawImage(el, 0, 0);
    }
  } else if (panel) {
    // Building the first floor plan or inventory frame can take an extra frame.
    slideTime += Math.min(dt, 0.04);
  }
  if (menuState.mode === "cancelLoad") slideTime = 0.24;
  const t = panel ? clamp(slideTime / 0.24, 0, 1) : 1;
  const remaining = (1 - t) ** 3 * (1 + 2 * t);
  menuState.slideX = mode === "map" ? Math.round(remaining * 1280) : 0;
  menuState.slideY = mode === "bag" ? Math.round(remaining * 720) : 0;
}
export function drawFrame(dt) {
  slidePanel(dt);
  if (menuState.mode === "play" || menuState.mode === "map")
    sceneState.mapHeading = followHeading(sceneState.mapHeading, playState.player.angle, dt);
  let key =
    menuState.mode === "menu"
      ? [menuState.mode, menuState.selection, soundState.enabled, floor(playState.time * 16)].join("|")
      : menuState.mode === "intro"
        ? "intro/" + floor(menuState.introTime * 24)
        : ["play"].includes(menuState.mode)
          ? ""
          : [
              menuState.mode,
              menuState.slideX,
              menuState.slideY,
              menuState.selection,
              menuState.mode === "contact" ? floor(playState.time * 12) : "",
              bagState.focus,
              worldState.level,
              tradeState.discussion,
              playState.run?.coins,
              menuState.mapLevel,
              menuState.mode === "map"
                ? [
                    Math.round(menuState.cursorX),
                    Math.round(menuState.cursorY),
                    playState.run.pins.length,
                  ]
                : "",
              menuState.mode === "map" ? sceneState.mapHeading : "",
              deviceState.usingPad,
              soundState.enabled,
              soundState.volume,
              soundState.musicEnabled,
              menuState.settingsTab,
              viewState.fov,
              deviceState.mouseX,
              deviceState.mouseY,
              menuState.alertTime > 0 ? menuState.alert : "",
              menuState.alertTime > 0 ? floor(playState.time * 16) : 0,
              bagState.hand ? JSON.stringify(bagState.hand) : "",
              menuState.mode === "bag" ? JSON.stringify([bagState.items, bagState.equipment]) : "",
              bagState.loadout,
              bagState.dropping,
            ].join("|");
  if (key && sceneKey === key) {
    return;
  }
  sceneKey = key;
  menuState.clicks = [];
  el.style.cursor = menuState.mode === "play" ? "none" : under() ? "pointer" : "default";
  if (menuState.mode === "intro") intro();
  else if (menuState.mode === "contact") contactScreen();
  else if (menuState.mode === "menu") title();
  else if (menuState.mode === "play") {
    renderWorld();
    radar();
    hud();
  } else if (menuState.mode === "cancelLoad") bag();
  else if (menuState.mode === "bag" || menuState.mode === "map") {
    g.save();
    const { slideX, slideY } = menuState;
    if (slideX || slideY) {
      g.drawImage(underlay, 0, 0);
      g.fillStyle = "#0a0b1066";
      g.fillRect(0, 0, 1280, 720);
      g.translate(slideX, slideY);
    }
    if (menuState.mode === "bag") bag();
    else mapScreen();
    g.restore();
  } else if (menuState.mode === "settings") settingsScreen();
  else if (menuState.mode === "shop") shopScreen();
  else result();
  if (["play"].includes(menuState.mode)) damageNotices();
  // One final conversion includes illumination, translucent HUD, transitions and screen shake.
  indexed(g, 1280, 720, menuState.mode === "dead" || menuState.mode === "confirmDead");
  if (menuState.mode !== "play") el.style.cursor = under() ? "pointer" : "default";
}
