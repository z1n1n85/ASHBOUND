import { warmBattleMusic } from "../features/audio/audio.js";
import { contactScreen } from "../ui/screens/contact.js";
import { intro } from "../ui/screens/intro.js";
import { damageNotices } from "../ui/hud/damage.js";
import { atlases, cover, fallen, wreck, monumentImages, fistSheet } from "../engine/assets/images.js";
import { loadArt } from "../generation/artwork/load.js";
import { canvas, el, g } from "../engine/rendering/canvas.js";
import { followHeading } from "../shared/compass.js";
import { under } from "../features/player/input.js";
import { clamp, floor } from "../shared/math.js";
import { indexed } from "../engine/rendering/palette.js";
import { renderWorld } from "../features/world/render.js";
import { update } from "./simulation.js";
import { bagState } from "../features/inventory/bag.js";
import { deviceState } from "../features/player/device.js";
import { menuState } from "../ui/menu.js";
import { playState } from "../features/player/play.js";
import { sceneState } from "../features/world/scene.js";
import { soundState } from "./state/sound.js";
import { viewState } from "./state/view.js";
import { tradeState } from "../features/trading/trade.state.js";
import { worldState } from "../features/world/world.js";
import { climbScreen } from "../ui/screens/climb.js";
import { radar } from "../ui/hud/radar.js";
import { hud } from "../ui/hud/hud.js";
import { bag } from "../ui/screens/inventory.js";
import { mapScreen } from "../ui/screens/map.js";
import { title } from "../ui/screens/menu.js";
import { relayScreen } from "../ui/screens/relay.js";
import { result } from "../ui/screens/screens.js";
import { settingsScreen } from "../ui/screens/settings.js";
import { shopScreen } from "../ui/screens/trade.js";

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
