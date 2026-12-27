import { ink, milk, rect, white } from "../../engine/rendering/draw.js";
import { label } from "../../engine/rendering/font.js";
import { menuState } from "../menu.js";
import { inscription, relief } from "./frames.js";
import { opts } from "../navigation.js";
import { actionButton } from "./widgets.js";

function declineDialog() {
  menuState.clicks = [];
  rect(0, 0, 1280, 720, "#05070b85");
  relief(361, 246, 558, 228, "vault");
  rect(390, 275, 500, 170, ink);
  inscription("ОТКАЗАТЬСЯ ОТ ЗАКАЗА?", 640, 302, 26, white, "center");
  label("Вернётся прежняя укладка.", 640, 341, 18, milk, "center");
  label("Остальные заказы сохранятся.", 640, 365, 18, milk, "center");
  opts().forEach(([name, choose], i) =>
    actionButton(403 + 244 * i, 389, 230, 46, name, choose, menuState.selection === i, i),
  );
}

export { declineDialog };
