import { tokens } from "../../generation/artwork/sovereigns.js";
import { portraits } from "../../generation/artwork/knights.js";
import { arms, cartridges } from "../../generation/artwork/weapons.js";
import { lootArt } from "../../generation/artwork/objects.js";
import { medkit, stock, wardens } from "../../content/stations/merchants.js";
import { weapons } from "../../content/weapons/weapons.js";
import { g } from "../../engine/rendering/canvas.js";
import { box, gold, grey, ice, ink, milk, path, rect, red, white } from "../../engine/rendering/draw.js";
import { label } from "../../engine/rendering/font.js";
import { PI, min, round } from "../../shared/math.js";
import { play } from "../../core/session.js";
import { offer, shopKey, transact } from "../../features/trading/trade.js";
import { menuState } from "../menu.js";
import { holo } from "../components/hologram.js";
import { playState } from "../../features/player/play.js";
import { tradeState } from "../../features/trading/trade.state.js";
import { worldState } from "../../features/world/world.js";
import { inscription } from "../components/frames.js";
import { hot, keyName, simpleBtn } from "../components/widgets.js";

function iconFor(q) {
  if (q === medkit) return lootArt[1];
  if (q.equip === "relic") return tokens[q.relic];
  return q.equip === "ammo" ? cartridges[q.slot] : arms[q.slot];
}
function equipBox(i, x, y, w, h) {
  let ammo = i.equip === "ammo",
    img = iconFor(i),
    count = ammo
      ? tradeState.purchase?.q.slot === i.slot && tradeState.purchase.q.equip === "ammo"
        ? tradeState.purchase.amount
        : playState.player.ammo[i.slot]
      : 0;
  let narrow = w < 100;
  g.save();
  g.imageSmoothingEnabled = false;
  if (i.equip === "relic") {
    g.drawImage(img, x + 10, y + 9, 52, 52);
    g.restore();
  } else if (narrow && !ammo) {
    g.translate(x + w / 2, y + h / 2);
    g.rotate(-PI / 2);
    g.drawImage(img, -49, -20, 98, 40);
    g.restore();
  } else {
    let iw = ammo ? 40 : min(w - 12, 112);
    g.drawImage(img, x + round((w - iw) / 2), y + 7, iw, ammo ? 35 : 39);
    g.restore();
  }
  label(
    ammo ? "×" + count : narrow ? "" : i.name,
    x + w / 2,
    y + h - 16,
    15,
    ammo ? gold : milk,
    "center",
  );
  if (i.hp < 100) {
    rect(x + 4, y + 3, 42, 17, ink);
    label(i.hp + "%", x + 6, y + 12, 14, red);
  }
  rect(x + 4, y + h - 5, w - 8, 3, "#492727");
  rect(x + 4, y + h - 5, ((w - 8) * i.hp) / 100, 3, i.hp > 40 ? ice : red);
}
function shopScreen() {
  let knight = wardens[worldState.level],
    tone = knight.tone,
    lines = tradeState.discussion
      ? knight.intro
      : playState.run.heard[worldState.level]
        ? knight.after
        : knight.intro;
  rect(0, 0, 1280, 720, ink);
  g.save();
  g.imageSmoothingEnabled = false;
  g.drawImage(portraits[worldState.level], 0, 0, 472, 720);
  g.restore();
  for (let y = 0; y < 720; y += 3) rect(0, y, 472, 1, "#0a0b1030");
  rect(470, 0, 4, 720, tone);
  rect(479, 0, 1, 720, "#604f44");
  rect(27, 576, 418, 112, "#0a0b10ee");
  box(29, 578, 414, 108, milk, 2);
  inscription(knight.name.toUpperCase(), 47, 630, 30, white);
  label(playState.run.coins + " КР", 521, 49, 25, gold);
  rect(518, 78, 714, 1, "#604f44");
  for (let i = 0; i < 2; i++) label(lines[i], 521, 110 + 31 * i, 21, white);
  if (tradeState.discussion) {
    let verse = [
      ["Сними шлем. Приложи ухо к камню.", "Слышишь? Он остановился вместе с тобой."],
      ["Ищи мой след там, где растут корни.", "На обратном пути пересчитай двери."],
      ["Мы хоронили тебя на рассвете.", "В ящике вместо тела лежало имя."],
    ][worldState.level];
    label("— " + knight.question, 521, 223, 22, gold);
    for (let i = 0; i < 2; i++) {
      label(knight.answer[i], 521, 292 + 34 * i, 21, milk);
      label(verse[i], 521, 454 + 34 * i, 21, milk);
    }
    label("◆", 521, 396, 25, tone);
    simpleBtn(520, 615, 712, keyName("ENTER", "A") + "   К ТОВАРАМ", () => shopKey("yes"), true);
    return;
  }
  if (menuState.alertTime > 0) holo(menuState.alert, 827, 193, 610, 30, 17, gold);
  for (let j = 0; j < stock[worldState.level].length; j++) {
    let { q, ammo, k, existing, amount, repair, unavailable, price } = offer(j);
    let y = 216 + j * 103,
      lit = menuState.selection === j;
    rect(518, y, 714, 94, lit ? "#493e39" : j % 2 ? "#12151d" : "#1c202b");
    if (lit) {
      rect(518, y, 4, 94, gold);
      path([530, y + 39, 540, y + 47, 530, y + 55], gold);
    }
    let img = iconFor(q);
    g.save();
    g.imageSmoothingEnabled = false;
    let scale = min(162 / img.width, 76 / img.height);
    g.drawImage(
      img,
      632 - (img.width * scale) / 2,
      y + 47 - (img.height * scale) / 2,
      img.width * scale,
      img.height * scale,
    );
    g.restore();
    label(q.name, 745, y + 31, 23, lit ? white : milk);
    let sub = q === medkit
      ? unavailable ? "ЗДОРОВЬЕ ПОЛНОЕ" : "ЗДОРОВЬЕ   +" + amount
      : repair
      ? "ПОЧИНКА  " + existing.hp + "%"
      : unavailable
        ? ammo
          ? "ПОЛНО"
          : "В РЮКЗАКЕ"
        : ammo
          ? weapons[k] + "  +" + amount
          : q.w + " × 1    " + q.kg + " КГ";
    label(sub, 745, y + 65, 17, repair ? ice : grey);
    label(
      unavailable && q !== medkit ? "—" : price ? price + " КР" : "ДАР",
      1210,
      y + 47,
      21,
      unavailable ? grey : price > playState.run.coins ? red : gold,
      "right",
    );
    hot(
      518,
      y,
      714,
      94,
      () => {
        menuState.selection = j;
        transact(j);
      },
      j,
    );
  }
  const selected = offer(menuState.selection);
  simpleBtn(
    518,
    644,
    227,
    keyName("ENTER", "A") + (selected.q === medkit ? "  ЛЕЧИТЬСЯ" : selected.repair ? "  ЧИНИТЬ" : "  ВЫБРАТЬ"),
    () => transact(menuState.selection),
    true,
  );
  simpleBtn(755, 644, 270, keyName("R", "Y") + "  " + knight.question, () => shopKey("swap"));
  simpleBtn(1035, 644, 197, keyName("ESC", "B") + "  УЙТИ", play);
}

export { equipBox, iconFor, shopScreen };
