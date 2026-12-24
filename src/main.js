import { warmBattleMusic } from "./engine/audio.js";
import { contactScreen } from "./ui/contact.js";
import { intro } from "./ui/intro.js";
import { damageNotices } from "./ui/damage.js";
import { atlases, cover, fallen, wreck, monumentImages, fistSheet } from "./art/assets.js";
import { loadArt } from "./art/load.js";
import { canvas, el, g } from "./engine/canvas.js";
import { followHeading } from "./engine/compass.js";
import { under } from "./engine/input.js";
import { clamp, floor } from "./engine/math.js";
import { indexed } from "./engine/palette.js";
import { renderWorld } from "./engine/render.js";
import { update } from "./game/simulation.js";
import { bagState } from "./state/bag.js";
import { deviceState } from "./state/device.js";
import { menuState } from "./state/menu.js";
import { playState } from "./state/play.js";
import { sceneState } from "./state/scene.js";
import { soundState } from "./state/sound.js";
import { viewState } from "./state/view.js";
import { tradeState } from "./state/trade.js";
import { worldState } from "./state/world.js";
import { climbScreen } from "./ui/climb.js";
import { radar } from "./ui/radar.js";
import { hud } from "./ui/hud.js";
import { bag } from "./ui/inventory.js";
import { mapScreen } from "./ui/map.js";
import { title } from "./ui/menu.js";
import { relayScreen } from "./ui/relay.js";
import { result } from "./ui/screens.js";
import { settingsScreen } from "./ui/settings.js";
import { shopScreen } from "./ui/trade.js";

// The input module installs listeners once. No game state lives on window.
let lastFrame = 0,
  sceneKey = "";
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
function loop(now) {
  let dt = clamp((now - lastFrame) / 1000, 0, 0.065);
  lastFrame = now;
  update(dt);
  slidePanel(dt);
  if (menuState.mode === "play" || menuState.mode === "map")
    sceneState.mapHeading = followHeading(sceneState.mapHeading, playState.player.angle, dt);
  let key =
    menuState.mode === "menu"
      ? [menuState.mode, menuState.selection, soundState.enabled, floor(playState.time * 16)].join("|")
      : menuState.mode === "intro"
        ? "intro/" + floor(menuState.introTime * 24)
        : ["play", "transit", "climb"].includes(menuState.mode)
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
              menuState.mode==="map" ? [Math.round(menuState.cursorX), Math.round(menuState.cursorY),playState.run.pins.length] : "",
              menuState.mode === "map" ? sceneState.mapHeading : "",
              menuState.mode === "relay" ? playState.run.relay.turns : 0,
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
              menuState.mode === "bag" ? JSON.stringify(bagState.items) : "",
              bagState.loadout,
              bagState.dropping,
            ].join("|");
  if (key && sceneKey === key) {
    requestAnimationFrame(loop);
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
  } else if (menuState.mode === "climb" || menuState.mode === "transit") climbScreen();
  else if (menuState.mode === "cancelLoad") bag();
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
  else if (menuState.mode === "relay") relayScreen();
  else result();
  if (["play", "climb", "transit"].includes(menuState.mode)) damageNotices();
  // One final conversion includes illumination, translucent HUD, transitions and screen shake.
  indexed(g, 1280, 720, menuState.mode === "dead" || menuState.mode === "confirmDead");
  if (menuState.mode !== "play") el.style.cursor = under() ? "pointer" : "default";
  requestAnimationFrame(loop);
}
async function boot() {
  await Promise.all([warmBattleMusic(), ...[cover, fallen, wreck, fistSheet, ...monumentImages, ...atlases].map((img) => img.decode())]);
  loadArt();
  document.querySelector("#notice").hidden = true;
  requestAnimationFrame(loop);
}
boot().catch((error) => {
  document.querySelector("#notice").hidden = false;
  document.querySelector("#notice").textContent =
    "Не удалось загрузить графику ASHBOUND. Проверьте файлы в assets.";
  console.error(error);
});

export { loop };
