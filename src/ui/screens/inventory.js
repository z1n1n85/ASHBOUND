import { balanceBand } from "../../features/movement/aim.js";
import { hearts } from "../../generation/artwork/sovereigns.js";
import { sockets } from "../../features/inventory/pack.js";
import { cargoArt } from "../../generation/artwork/load.js";
import { goods } from "../../content/items/freight.js";
import { g } from "../../engine/rendering/canvas.js";
import { amber, box, gold, grey, ice, ink, milk, path, rect, red, white } from "../../engine/rendering/draw.js";
import { label } from "../../engine/rendering/font.js";
import { clamp, floor, max, min, round } from "../../shared/math.js";
import { GS, GX, GY, RX, pending, targetName, valid } from "../../features/inventory/inventory.js";
import { deliveries, fee, payment, credits } from "../../features/contracts/payment.js";
import { condition } from "../../core/session.js";
import { endBag, packBonuses, pickFromGrid, rotate, selectItem } from "../../features/inventory/transfer.js";
import { bagState } from "../../features/inventory/bag.js";
import { deviceState } from "../../features/player/device.js";
import { menuState } from "../menu.js";
import { holo } from "../components/hologram.js";
import { playState } from "../../features/player/play.js";
import { tradeState } from "../../features/trading/trade.state.js";
import { worldState } from "../../features/world/world.js";
import { inscription, ironBoard, relief, seal, trim } from "../components/frames.js";
import { sealOf } from "./map.js";
import { act, opts } from "../navigation.js";
import { equipBox, iconFor } from "./trade.js";
import { actionButton, hot, keyName, simpleBtn } from "../components/widgets.js";

function objectIcon(q, x, y, w, h) {
  let img = q.heart != null ? hearts[q.heart] : q.equip ? iconFor(q) : cargoArt[goods.findIndex((t) => t[0] === q.name)];
  if (!img) return;
  let rt = img.width / img.height,
    k = min(w / img.width, h / img.height, 1.68);
  g.save();
  g.imageSmoothingEnabled = false;
  let iw = round(img.width * k),
    ih = round(img.height * k);
  g.drawImage(img, round(x + (w - iw) * 0.5), round(y + (h - ih) * 0.5), iw, ih);
  g.restore();
}
function marks(i, x, y) {
  for (const p of sockets(i)) {
    let X = x + (p.x - i.x) * GS - 2 - p.dx * 8,
      Y = y + (p.y - i.y) * GS - 2 - p.dy * 8;
    rect(X - 7, Y - 7, 14, 14, ink);
    label(p.glyph, X, Y, 14, p.glyph === "+" ? ice : gold, "center");
  }
}
function gridBox(i, j, held = false) {
  let x = (i.right ? RX : GX) + i.x * GS,
    y = GY + i.y * GS,
    w = i.w * GS - 4,
    h = i.h * GS - 4;
  let bad = held && !valid(bagState.items[j], i),
    a = bad ? red : amber,
    sel = j === bagState.focus;
  relief(x - 1, y - 1, w + 2, h + 2, sel ? "chosen" : "slot");
  if (bad) {
    rect(x + 2, y + 2, w - 4, h - 4, "#74342b91");
    box(x + 1, y + 1, w - 2, h - 2, red, 2);
  }
  if (i.equip) {
    equipBox(i, x, y, w, h);
    marks(i, x, y);
    if (!bagState.hand) hot(x, y, w, h, () => pickFromGrid(j, x, y));
    return;
  }
  let to = targetName(i).toUpperCase();
  if (w >= 140 && h >= 140) {
    objectIcon(i, x + 12, y + 8, w - 24, h - 61);
    label(i.name + "  " + i.kg + " кг", x + w / 2, y + h - 39, 15, milk, "center");
    label(to, x + w / 2, y + h - 17, min(18, floor((w - 10) / (0.61 * to.length))), a, "center");
  } else if (h > 100) {
    objectIcon(i, x + 7, y + 19, w - 14, h - 62);
    label(i.kg + " кг", x + w / 2, y + h - 35, 14, milk, "center");
    label(to, x + w / 2, y + h - 15, 14, a, "center", "", g, w - 7);
  } else {
    let tw = clamp(w * 0.56, 85, 139),
      area = w - tw - 12;
    objectIcon(i, x + 8, y + 7, area, h - 14);
    label(i.kg + " кг", x + w - tw * 0.5 - 6, y + 23, 15, milk, "center");
    label(to, x + w - tw * 0.5 - 6, y + 47, 16, a, "center", "", g, tw);
  }
  rect(x + 5, y + h - 5, w - 10, 3, "#492727");
  rect(x + 5, y + h - 5, ((w - 10) * i.hp) / 100, 3, i.hp < 60 ? red : ice);
  if (i.hp < 100) {
    rect(x + 4, y + 4, 45, 18, ink);
    label(i.hp + "%", x + 7, y + 13, 14, red);
  }
  marks(i, x, y);
  if (!bagState.hand) hot(x, y, w, h, () => pickFromGrid(j, x, y));
}
function packGuide(f) {
  const notes = [
    ["+ ЩИТ", "Груз и вещь с одним знаком", "Урон грузу при падении −50%", f.safe.size],
    ["= КОНТУР", "Оружие и патроны или груз", "Шанс сберечь выстрел 20%", f.guns.size],
    ["+ ОПОРА", "Груз и предмет от 10 кг", "Потеря баланса −25%", f.base],
  ];
  notes.forEach(([title, rule, bonus, on], j) => {
    const x = 373 + j * 290, color = on ? (j === 1 ? ice : gold) : grey;
    rect(x - 12, 36, 3, 54, on ? color : "#493e39");
    label(title, x, 44, 16, on ? color : milk);
    label(on ? "ВКЛ" : "ВЫКЛ", x + 256, 44, 14, color, "right");
    label(rule, x, 64, 15, milk, "left", "", g, 259);
    label(bonus, x, 82, 15, color, "left", "", g, 259);
  });
}
function activeOrders() {
  const stops = worldState.stops;
  const groups = deliveries(bagState.items, stops, playState.run.coins);
  const pickup = stops.find(s => s.returns?.length);
  inscription("АКТИВНЫЕ ЗАКАЗЫ", RX + 2, 128, 20, white);
  if (!groups.length && !pickup) {
    label("Нет активных заказов", RX + 264, GY + 212, 19, grey, "center");
    return;
  }
  // One header per station and one line per parcel. Reserve space for a return pickup.
  const lines = groups.reduce((n, group) => n + group.cargo.length + 1, pickup ? 2 : 0);
  const step = min(40, floor(416 / lines));
  const size = min(18, step - 4);
  let y = GY + 4 + floor(step / 2);
  for (const { station, cargo, amount } of groups) {
    rect(RX + 5, y - floor(step / 2), 518, step - 2, "#211f26");
    if (step >= 26) sealOf(station, RX + 25, y, step >= 36 ? 2 : 1);
    label(station.name.toUpperCase(), RX + 50, y, size, white);
    label(["−1", "0", "+1"][station.level], RX + 315, y, size, ice, "right");
    label(credits(amount), RX + 506, y, size, amount < 0 ? red : gold, "right");
    y += step;
    for (const q of cargo) {
      const penalty = q.hp < 50;
      objectIcon(q, RX + 8, y - step / 2 + 2, 34, step - 4);
      label(q.name, RX + 50, y, size, milk, "left", "", g, 243);
      label(q.hp + "%", RX + 365, y, size, penalty ? red : q.hp < 100 ? amber : grey, "right");
      if (cargo.length > 1)
        label(credits(fee(q)), RX + 506, y, size, penalty ? red : grey, "right");
      else if (penalty) label("ШТРАФ", RX + 506, y, size, red, "right");
      y += step;
    }
  }
  if (pickup) {
    const q = pickup.returns[0];
    label("ЗАБРАТЬ   /   " + pickup.name.toUpperCase(), RX + 16, y, size, amber);
    label(q.name + "   /   " + targetName(q), RX + 16, y + step, size, milk, "left", "", g, 370);
    label(credits(fee(q)), RX + 506, y + step, size, gold, "right");
  }
}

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

function bag() {
  ironBoard();
  let todo = pending(),
    next = worldState.stops[bagState.receiver];
  seal(84, 65, 21, amber);
  inscription("РЮКЗАК", 126, 64, 33, white);
  rect(45, 98, 1190, 2, "#80664d");
  label(bagState.bagMass + " / 48 КГ", GX + 524, 128, 18, amber, "right");
  if (bagState.dropping || bagState.loadout) inscription(
    bagState.dropping
      ? "ПРИЁМ  /  " + next.name.toUpperCase()
      : "СКЛАД  /  " + playState.run.contact.station.name.toUpperCase(),
    RX + 2,
    128,
    20,
    white,
  );
  if (todo.length) label("ОСТАЛОСЬ " + todo.length, 1223, 128, 16, amber, "right");
  const showOrders = !todo.length && !bagState.dropping && !bagState.loadout && !tradeState.purchase;
  for (let X of [GX, RX]) {
    const extension = X === RX && showOrders ? 48 : 0;
    relief(X - 26, GY - 26, 580, 428 + extension, "vault");
    rect(X - 2, GY - 2, 532, 380 + extension, "#09090b");
    if (X === RX && !bagState.dropping) continue;
    for (let x = 0; x < 7; x++)
      for (let y = 0; y < 5; y++) {
        let u = X + x * GS,
          v = GY + y * GS;
        rect(u, v, GS - 4, GS - 4, "#0b0a0d");
        box(u, v, 74, 74, "#352d29", 2);
        rect(u - 2, v - 2, 4, 4, "#604f44");
      }
  }
  if (showOrders) activeOrders();
  let toRight = bagState.hand ? bagState.hand.right : bagState.dropping;
  g.save();
  g.translate(639, 362);
  g.scale(toRight ? 1 : -1, 1);
  seal(0, 0, 29, "#80664d");
  path([-17, -7, 4, -7, 4, -17, 24, 0, 4, 17, 4, 7, -17, 7], gold);
  g.restore();
  rect(625, 413, 29, 25, ink);
  label(keyName("F", "X"), 639, 426, 16, milk, "center");
  let k = 0,
    rowH = min(74, floor(370 / max(1, todo.length)));
  bagState.items.forEach((q, j) => {
    if (!q.right || bagState.dropping) {
      if (!bagState.hand || bagState.focus !== j) gridBox(q, j);
      return;
    }
    let x = RX + 5,
      y = GY + 5 + k++ * rowH,
      a = amber;
    relief(x, y, 517, rowH - 5, j === bagState.focus ? "chosen" : "slot");
    objectIcon(q, x + 8, y + 4, 70, rowH - 14);
    label(q.name + (q.fragile ? " *" : ""), x + 94, y + rowH * 0.29, 18, milk);
    label(targetName(q).toUpperCase(), x + 94, y + rowH * 0.65, 16, a);
    label(q.w + " × " + q.h, x + 307, y + 33, 17, grey);
    label(q.kg + " кг", x + 497, y + 33, 19, milk, "right");
    if (!bagState.hand) hot(x, y, 517, rowH - 5, () => pickFromGrid(j, x, y));
  });
  if (bagState.hand && (!bagState.hand.right || bagState.dropping))
    gridBox(bagState.hand, bagState.focus, true);
  if (bagState.hand && bagState.hand.right && !bagState.dropping) trim(RX - 6, GY - 6, 540, 388, ice);
  const center = GX + 264, halfWidth = 236;
  label("БАЛАНС", center, 592, 17, grey, "center");
  rect(center - halfWidth, 622, halfWidth * 2, 10, "#584941");
  rect(center - halfWidth * balanceBand, 622, 2 * halfWidth * balanceBand, 10, ice);
  rect(center + bagState.bias * halfWidth - 10, 614, 20, 26, white);
  let msg = deviceState.usingPad
    ? "Крестовина — выбор и движение. X — сменить сторону."
    : "Перетащите ящики в рюкзак. Тяжёлые лучше класть вниз.";
  if (bagState.dropping && !bagState.hand)
    msg = "Перенесите вправо грузы для пункта «" + next.name + "».";
  if (!todo.length && !bagState.hand)
    msg = bagState.dropping
      ? "Подтвердите передачу, чтобы получить награду."
      : "";
  let prevPack = bagState.perks;
  if (bagState.hand) {
    const preview = bagState.items.slice();
    if (valid(preview[bagState.focus], bagState.hand)) preview[bagState.focus] = bagState.hand;
    else preview.splice(bagState.focus, 1);
    prevPack = packBonuses(preview);
  }
  for (const { x, y, dx, glyph } of prevPack.seams) {
    const X = GX + x * GS - 2,
      Y = GY + y * GS - 2,
      c = glyph === "+" ? ice : gold;
    box(X - (dx ? 16 : 9), Y - (dx ? 9 : 16), dx ? 32 : 18, dx ? 18 : 32, c, 2);
  }
  packGuide(prevPack);
  if (bagState.dropping) {
    let a = bagState.items.filter((q) => q.to === bagState.receiver),
      f = condition(a);
    label(
      credits(payment(a, playState.run.coins)) + "   /   БОЕЗАПАС " + round(f * 100) + "%",
      RX + 264,
      590,
      16,
      amber,
      "center",
    );
  } else if (bagState.hand) {
    msg = "Совместите знаки на гранях. Поворот — " + keyName("R", "Y") + ".";
  }
  if (tradeState.purchase)
    msg = bagState.hand
      ? "Найдите место в рюкзаке. " +
        keyName("R", "Y") +
        " — поворот. " +
        keyName("ESC", "B") +
        " — отпустить."
      : (tradeState.purchase.loot
          ? "Подбор"
          : tradeState.purchase.price
            ? "К оплате " + tradeState.purchase.price + " КР"
            : "Дар рыцаря") +
        "     /     " +
        keyName("ESC", "B") +
        " — отменить.";
  else if (bagState.hand?.equip && !bagState.dropping)
    msg = "Совместите знаки = на оружии и боеприпасах или грузе.";
  if (bagState.loadout && bagState.items.reduce((cells, q) => cells + q.w * q.h, 0) > 35)
    msg =
      "Не хватает ячеек. " +
      keyName("Esc", "B") +
      " — " +
      (bagState.hand ? "отпустить, ещё раз — отказаться." : "отказаться от заказа.");
  const hintY = showOrders ? 636 : 622;
  if (menuState.alertTime > 0) holo(menuState.alert, RX + 264, hintY, 528, 26, 15, red);
  else if (msg) label(msg, RX + 264, hintY, 16, milk, "center", "", g, 524);
  simpleBtn(
    47,
    650,
    218,
    keyName("ПРОБЕЛ", "A") + (bagState.hand ? "  ПОЛОЖИТЬ" : "  ВЗЯТЬ"),
    selectItem,
  );
  simpleBtn(279, 650, 220, keyName("R", "Y") + "  ПОВЕРНУТЬ", rotate);
  simpleBtn(
    513,
    650,
    220,
    keyName("ESC", "B") +
      (bagState.hand ? "  ОТПУСТИТЬ" : bagState.loadout ? "  ОТКАЗАТЬСЯ" : "  НАЗАД"),
    () => endBag(true),
  );
  simpleBtn(
    747,
    650,
    484,
    keyName("ENTER", "MENU") +
      (bagState.hand
        ? "  ПОЛОЖИТЬ"
        : tradeState.purchase
          ? tradeState.purchase.loot
            ? "  ПОДОБРАТЬ"
            : tradeState.purchase.price
              ? "  КУПИТЬ ЗА " + tradeState.purchase.price + " КР"
              : "  ПРИНЯТЬ ДАР"
          : bagState.dropping
            ? "  ПОДТВЕРДИТЬ ПЕРЕДАЧУ"
            : bagState.loadout
              ? "  НАЧАТЬ ДОСТАВКУ"
              : "  ПРОДОЛЖИТЬ"),
    () => act("go"),
    !todo.length && !bagState.hand,
  );
  if (menuState.mode === "cancelLoad") declineDialog();
}

export { bag };
