import { warmBattleMusic } from "../engine/audio.js";
import { contactScreen } from "../ui/contact.js";
import { intro } from "../ui/intro.js";
import { damageNotices } from "../ui/damage.js";
import { atlases, cover, fallen, wreck, monumentImages, fistSheet } from "../art/assets.js";
import { loadArt } from "../art/load.js";
import { canvas, el, g } from "../engine/canvas.js";
import { followHeading } from "../engine/compass.js";
import { under } from "../engine/input.js";
import { clamp, floor } from "../engine/math.js";
import { indexed } from "../engine/palette.js";
import { renderWorld } from "../engine/render.js";
import { update } from "../game/simulation.js";
import { bagState } from "../state/bag.js";
import { deviceState } from "../state/device.js";
import { menuState } from "../state/menu.js";
import { playState } from "../state/play.js";
import { sceneState } from "../state/scene.js";
import { soundState } from "../state/sound.js";
import { viewState } from "../state/view.js";
import { tradeState } from "../state/trade.js";
import { worldState } from "../state/world.js";
import { climbScreen } from "../ui/climb.js";
import { radar } from "../ui/radar.js";
import { hud } from "../ui/hud.js";
import { bag } from "../ui/inventory.js";
import { mapScreen } from "../ui/map.js";
import { title } from "../ui/menu.js";
import { relayScreen } from "../ui/relay.js";
import { result } from "../ui/screens.js";
import { settingsScreen } from "../ui/settings.js";
import { shopScreen } from "../ui/trade.js";

import { loop } from "./game-loop.js";
export async function boot() {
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
