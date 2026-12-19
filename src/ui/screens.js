import { themes } from "../art/world.js";
import { amber, gold, grey, ice, milk, rect, red, white } from "../engine/draw.js";
import { head, label } from "../engine/font.js";
import { round } from "../engine/math.js";
import { score } from "../game/profile.js";
import { menuState } from "../state/menu.js";
import { playState } from "../state/play.js";
import { profileState } from "../state/profile.js";
import { worldState } from "../state/world.js";
import { inscription, relief } from "./frames.js";
import { fullscreen, menu } from "./navigation.js";
import { backdrop, keyName, logo, options, screenHeading, simpleBtn } from "./widgets.js";

function helpScreen() {
  backdrop(0.91);
  relief(22, 13, 1236, 692, "vault");
  screenHeading("УПРАВЛЕНИЕ", "ПАМЯТКА КУРЬЕРА");
  let rows = [
    ["Движение и обзор", "WASD + мышь / стрелки", "Левый и правый стики"],
    ["Стрелять / сменить оружие", "ЛКМ / Q или 1–5", "RT / LB и RB"],
    ["Бег / держать баланс", "Shift / C или ПКМ", "LS или B / LT"],
    ["Терминал, трос, лифт / подбор", "E / F", "A / X"],
    ["Рюкзак / карта / пауза", "Tab / M / Esc", "Y / View / Menu"],
    ["Ящик или ячейка / поворот", "Стрелки / R", "Крестовина / Y"],
    ["Взять, положить / сменить сторону", "Пробел / F", "A / X"],
    ["Закончить передачу / отменить", "Enter / Esc", "Menu / B"],
    ["Торг / спросить рыцаря", "G / R", "X / Y"],
    ["Слой карты", "Стрелки вверх и вниз", "Крестовина ↑ ↓"],
  ];
  ["ДЕЙСТВИЕ", "КЛАВИАТУРА И МЫШЬ", "XBOX"].forEach((s, j) =>
    label(s, [69, 527, 930][j], 179, 18, amber),
  );
  rows.forEach((row, i) => {
    let y = 213 + i * 35;
    rect(56, y - 17, 1168, 33, i % 2 ? "#1b1718" : "#252227");
    row.forEach((s, j) => label(s, [69, 527, 930][j], y, 19, j === 2 ? ice : milk));
  });
  label(
    "На скале нажимайте A или пробел в зелёной зоне. Сначала найдите комплект К на заставе.",
    56,
    574,
    18,
    white,
  );
  label(
    "Рюкзак. От 10 кг на дне — устойчивость. Общий край от 2 клеток — защита. Разные адреса рядом — темп огня.",
    56,
    605,
    16,
    white,
  );
  simpleBtn(56, 642, 370, keyName("ESC", "B") + "  НАЗАД", () => menu(menuState.previous), true);
  simpleBtn(850, 642, 374, "F10  ВО ВЕСЬ ЭКРАН", fullscreen);
}
function result() {
  backdrop(0.71);
  let dead = menuState.mode === "dead" || menuState.mode === "confirmDead",
    pause = menuState.mode === "pause",
    ask = menuState.mode.startsWith("confirm") || menuState.mode === "cancelLoad",
    end = menuState.mode === "done";
  logo(73, 72);
  inscription(
    ask ? "ЗАВЕРШИТЬ РЕЙС?" : dead ? "СВЯЗЬ ПОТЕРЯНА" : pause ? "МЕНЮ" : "ПЕЧАТЬ СНЯТА",
    70,
    166,
    46,
    dead ? red : milk,
  );
  label(
    ask
      ? "Прогресс рейса будет потерян."
      : dead
        ? "Вернитесь к последнему терминалу."
        : end
          ? "ИТОГ   " +
            score() +
            " ОЧКОВ     /     РЕКОРД   " +
            profileState.best +
            "    /    " +
            playState.run.receipt
          : themes[worldState.level].name.toUpperCase() + "   /   " + playState.run.coins + " КР",
    74,
    226,
    21,
    gold,
  );
  let quality = playState.run.delivered
    ? round(playState.run.quality / playState.run.delivered) + "%"
    : "—";
  [
    ["ПОСЫЛКИ", playState.run.delivered],
    ["ЦЕЛОСТЬ", quality],
    ["УБИТО", playState.run.kills],
    ["ПОТЕРИ", playState.run.deaths],
  ].forEach(([key, value], i) => {
    let x = 74 + i * 151;
    label(key, x, 303, 16, grey);
    head(value, x, 343, 32, milk);
  });
  if (end) label("Пустой рюкзак весит ровно столько, сколько ты.", 73, 384, 18, grey);
  options(73, pause ? 371 : 411, 414, 48);
}

export { helpScreen, result };
