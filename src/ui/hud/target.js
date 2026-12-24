import { species, mechanical } from "../../content/enemies/enemies.js";
import { gold, ink, milk, rect, red } from "../../engine/rendering/draw.js";
import { label } from "../../engine/rendering/font.js";
import { clamp } from "../../shared/math.js";
import { inSight } from "../../features/combat/weapons.js";
import { playState } from "../../features/player/play.js";
import { projection } from "../components/hologram.js";


function showWeakness() {
  let e = inSight();
  if (!e) return;
  if (e.echo) {
    label("ВАШЕ ЭХО", 640, 87, 20, red, "center");
    return;
  }
  if (mechanical(e)) {
    projection(506, 42, 268, 27);
    label("ИГЛОМЁТ  +50% УРОНА", 640, 55, 16, gold, "center");
  }
  if (e.boss) {
    projection(438, 66, 404, 86);
    label(e.boss.name, 640, 86, 19, milk, "center");
    rect(459, 101, 362, 17, ink);
    rect(460, 102, 360 * clamp(e.hp / e.maxHp, 0, 1), 15, red);
    label(
      [
        e.jump ? "ПРЫЖОК   /   В СТОРОНУ" : "УДАР ПРИ ПРИЗЕМЛЕНИИ",
        e.charge > playState.gameTime ? "РЫВОК   /   В СТОРОНУ" : "СЛУШАЙ ТОПОТ",
        playState.run.shadow > playState.gameTime ? "ЗАЛП   /   В УКРЫТИЕ" : "ЗАСЛОНЯЕТ СОЛНЦЕ",
      ][e.boss.z],
      640,
      135,
      14,
      gold,
      "center",
    );
    return;
  }
  projection(447, 65, 386, 40);
  label(species[e.id].name, 462, 85, 16, milk);
  rect(596, 77, 220, 17, ink);
  rect(597, 78, 218 * clamp(e.hp / e.maxHp, 0, 1), 15, red);
}

export { showWeakness };
