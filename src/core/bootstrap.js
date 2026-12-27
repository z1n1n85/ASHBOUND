import { warmBattleMusic } from "../features/audio/audio.js";
import { loadArt } from "../generation/artwork/load.js";
import { loop } from "./game-loop.js";
import { buildWordmark } from "../ui/screens/menu.js";
import { installInput } from "../ui/input.js";
import { loadProfile } from "./profile.js";

import { worldArt } from "../generation/artwork/world.js";
import { stationArt } from "../generation/artwork/metal.js";
export async function boot() {
  loadProfile();
  await Promise.all([warmBattleMusic(), loadArt()]);
  installInput();
  buildWordmark();
  worldArt(1);
  stationArt();
  document.getElementById("notice").hidden = true;
  requestAnimationFrame(loop);
}
boot().catch((error) => {
  document.getElementById("notice").hidden = false;
  document.getElementById("notice").textContent =
    "Не удалось загрузить графику ASHBOUND. Проверьте файлы в assets.";
  console.error(error);
});
