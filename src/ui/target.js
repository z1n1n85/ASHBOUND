import { weapons } from "../data/weapons.js";
import { gold, ice, ink, milk, rect, red } from "../engine/draw.js";
import { head, label } from "../engine/font.js";
import { clamp } from "../engine/math.js";
import { weaponItem } from "../game/trade.js";
import { inSight, requiredGun } from "../game/weapons.js";
import { playState } from "../state/play.js";
import { projection } from "./hologram.js";
import { keyName } from "./widgets.js";

function showWeakness() {
  let e = inSight();
  if (!e) return;
  if (e.echo) {
    label("ВАШЕ ЭХО", 640, 87, 20, red, "center");
    return;
  }
  if (e.boss) {
    projection(438, 66, 404, 76);
    label(e.boss.name, 640, 86, 19, milk, "center");
    rect(459, 101, 362, 7, ink);
    rect(460, 102, 360 * clamp(e.hp / e.maxHp, 0, 1), 5, red);
    label(
      [
        "ИДЁТ НА ЗВУК  /  ТРОС ОТВЛЕКАЕТ",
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
  let gun = requiredGun(e);
  if (gun < 0) return;
  let count = playState.player.ammo[gun],
    ready = playState.player.gun === gun;
  let color = !count || !weaponItem(gun) ? red : ready ? ice : gold;
  let suffix = !weaponItem(gun)
    ? "НЕТ ОРУЖИЯ"
    : !count
      ? "НЕТ ПАТРОНОВ"
      : ready
        ? "В РУКАХ   " + count
        : "[" +
          keyName(gun + 1, (gun - playState.player.gun + 5) % 5 < 3 ? "RB" : "LB") +
          "]   " +
          count;
  projection(447, 20, 386, 76);
  rect(451, 39, 3, 46, color);
  label(e.id === 2 ? "МУТАНТ" : "ИСПОЛИН", 470, 46, 17, milk);
  rect(574, 42, 234, 7, ink);
  rect(575, 43, 232 * clamp(e.hp / e.maxHp, 0, 1), 5, red);
  head("ТОЛЬКО " + weapons[gun], 470, 76, 20, color);
  label(suffix, 810, 76, 16, color, "right");
}

export { showWeakness };
