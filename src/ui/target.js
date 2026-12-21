import { species, mechanical } from "../data/enemies.js";
import { gold, ink, milk, rect, red } from "../engine/draw.js";
import { label } from "../engine/font.js";
import { clamp } from "../engine/math.js";
import { inSight } from "../game/weapons.js";
import { playState } from "../state/play.js";
import { projection } from "./hologram.js";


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
    projection(438, 66, 404, 76);
    label(e.boss.name, 640, 86, 19, milk, "center");
    rect(459, 101, 362, 7, ink);
    rect(460, 102, 360 * clamp(e.hp / e.maxHp, 0, 1), 5, red);
    label(
      [
        e.jump ? "ПРЫЖОК   /   В СТОРОНУ" : "УДАР ПРИ ПРИЗЕМЛЕНИИ",
        e.charge > playState.gameTime ? "РЫВОК   /   В СТОРОНУ" : "СЛУШАЙ ТОПОТ",
        playState.run.shadow > playState.gameTime ? "ЗАЛП   /   В УКРЫТИЕ" : "ЗАСЛОНЯЕТ СОЛНЦЕ",
      ][e.boss.z],
      640,
      125,
      14,
      gold,
      "center",
    );
    return;
  }
  projection(447, 65, 386, 40);
  label(species[e.id].name, 462, 85, 16, milk);
  rect(596, 82, 220, 7, ink);
  rect(597, 83, 218 * clamp(e.hp / e.maxHp, 0, 1), 5, red);
}

export { showWeakness };
