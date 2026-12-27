import { warmBattleMusic } from "../features/audio/audio.js";
import { loadArt } from "../generation/artwork/load.js";
import { loop } from "./game-loop.js";
import { buildWordmark } from "../ui/screens/menu.js";
import { installInput } from "../ui/input.js";
import { loadProfile } from "./profile.js";

export async function boot() {
  loadProfile();
  await Promise.all([warmBattleMusic(), loadArt()]);
  installInput();
  buildWordmark();
  document.querySelector("#notice").hidden = true;
  requestAnimationFrame(loop);
}
boot().catch((error) => {
  document.querySelector("#notice").hidden = false;
  document.querySelector("#notice").textContent =
    "Не удалось загрузить графику ASHBOUND. Проверьте файлы в assets.";
  console.error(error);
});
