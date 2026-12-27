import { balanceBand } from "../../features/movement/aim.js";
import { hearts } from "../../generation/artwork/sovereigns.js";
import { sockets } from "../../features/inventory/pack.js";
import { cargoArt } from "../../generation/artwork/load.js";
import { goods } from "../../content/items/freight.js";
import { g } from "../../engine/rendering/canvas.js";
import { amber, box, gold, grey, ice, ink, milk, path, rect, red, white } from "../../engine/rendering/draw.js";
import { label } from "../../engine/rendering/font.js";
import { clamp, floor, max, min, round } from "../../shared/math.js";
import { COLS, ROWS, GS, GX, GY, RX, pending, targetName, valid, packBonuses } from "../../features/inventory/inventory.js";
import { deliveries, fee, payment, credits } from "../../features/contracts/payment.js";
import { condition } from "../../features/contracts/delivery.js";
import { endBag } from "../../features/inventory/transfer.js";
import { pickFromGrid, rotate, selectItem } from "../../features/inventory/placement.js";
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
    rect(X - 5, Y - 5, 10, 10, p.glyph === "red" ? red : ice);
  }
}
function affinityText(i, x, y, w, active = false) {
  if (!i.affinity) return;
  const needs = Object.entries(i.affinity.requires);
  const width = needs.length * 22;
  rect(x+3,y-17,w-6,32,ink);
  label(i.affinity.effect === "shield" ? "ПАДЕНИЕ -50%" : i.effect || i.affinity.effect, x+w/2,y-9,12,active ? ice : milk,"center","",g,w-8);
  needs.forEach(([color,n],j)=>{
    const u=x+w/2-width/2+j*22;
    rect(u,y+1,9,9,color === "red" ? red : ice);
    label(n,u+11,y+5,11,milk);
  });
}
function gridBox(i, j, held = false, perks = bagState.perks) {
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
    equipBox(i, x, y, w, h - (i.affinity ? 32 : 0));
    affinityText(i,x,y+h-22,w,perks.active?.has(i));
    marks(i, x, y);
    if (!bagState.hand) hot(x, y, w, h, () => pickFromGrid(j, x, y));
    return;
  }
  let to = targetName(i).toUpperCase();
  const artH = h - (i.affinity ? 32 : 0);
  if (w >= 140 && h >= 140) {
    objectIcon(i, x + 12, y + 8, w - 24, artH - 61);
    label(i.name + "  " + i.kg + " кг", x + w / 2, y + artH - 39, 15, milk, "center");
    label(to, x + w / 2, y + artH - 17, min(18, floor((w - 10) / (0.61 * to.length))), a, "center");
  } else if (w < 100 && h < 100) {
    objectIcon(i,x+5,y+5,w-10,artH-32);
    label(i.kg+" кг",x+w/2,y+artH-20,13,milk,"center");
  } else if (h > 100) {
    objectIcon(i, x + 7, y + 19, w - 14, artH - 62);
    label(i.kg + " кг", x + w / 2, y + artH - 35, 14, milk, "center");
    label(to, x + w / 2, y + artH - 15, 14, a, "center", "", g, w - 7);
  } else {
    let tw = clamp(w * 0.56, 85, 139),
      area = w - tw - 12;
    objectIcon(i, x + 8, y + 7, area, artH - 14);
    label(i.kg + " кг", x + w - tw * 0.5 - 6, y + 23, 15, milk, "center");
    label(to, x + w - tw * 0.5 - 6, y + 42, 16, a, "center", "", g, tw);
  }
  rect(x + 5, y + h - 5, w - 10, 3, "#492727");
  rect(x + 5, y + h - 5, ((w - 10) * i.hp) / 100, 3, i.hp < 60 ? red : ice);
  if (i.hp < 100) {
    rect(x + 4, y + 4, 45, 18, ink);
    label(i.hp + "%", x + 7, y + 13, 14, red);
  }
  if (i.affinity) {
    const on = perks.active?.has(i);
    affinityText(i,x,y+h-22,w,on);
  }
  marks(i, x, y);
  if (!bagState.hand) hot(x, y, w, h, () => pickFromGrid(j, x, y));
}
function packGuide(f) {
  label("ЦВЕТОВЫЕ СВЯЗИ  /  " + f.seams.length + "  /  БОНУСЫ  " + f.active.size, 450, 64, 18, milk);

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
  label(bagState.bagMass + " / 48 КГ", GX + COLS * GS, 128, 18, amber, "right");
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
    relief(X - 26, GY - 26, X === GX ? COLS * GS + 52 : 580, (X === GX ? ROWS * GS + 52 : 428) + extension, "vault");
    rect(X - 2, GY - 2, X === GX ? COLS * GS + 4 : 532, (X === GX ? ROWS * GS + 4 : 380) + extension, "#09090b");
    if (X === RX && !bagState.dropping) continue;
    for (let x = 0; x < COLS; x++)
      for (let y = 0; y < ROWS; y++) {
        let u = X + x * GS,
          v = GY + y * GS;
        rect(u, v, GS - 4, GS - 4, "#0b0a0d");
        box(u, v, GS - 2, GS - 2, "#352d29", 2);
        rect(u - 2, v - 2, 4, 4, "#604f44");
      }
  }
  inscription("СНАРЯЖЕНИЕ", GX, 507, 20, white);
  bagState.equipment.forEach((q,j) => {
    const x=GX+j*88, y=524;
    relief(x,y,84,66,"slot");
    equipBox(q,x,y,84,66);
  });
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
  let prevPack = bagState.perks;
  if (bagState.hand) {
    const preview = bagState.items.slice();
    if (valid(preview[bagState.focus], bagState.hand)) preview[bagState.focus] = bagState.hand;
    else preview.splice(bagState.focus, 1);
    prevPack = packBonuses(preview);
  }
  let k = 0,
    rowH = min(74, floor(370 / max(1, todo.length)));
  bagState.items.forEach((q, j) => {
    if (!q.right || bagState.dropping) {
      if (!bagState.hand || bagState.focus !== j) gridBox(q, j, false, prevPack);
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
    label(q.kg + " кг", x + 497, y + 17, 16, milk, "right");
    if(q.affinity) affinityText(q,x+365,y+rowH-22,140);
    (q.ports || []).forEach((p,n)=>rect(x+80+n*12,y+rowH-14,9,9,p.color === "red" ? red : ice));
    if (!bagState.hand) hot(x, y, 517, rowH - 5, () => pickFromGrid(j, x, y));
  });
  if (bagState.hand && (!bagState.hand.right || bagState.dropping))
    gridBox(bagState.hand, bagState.focus, true, prevPack);
  if (bagState.hand && bagState.hand.right && !bagState.dropping) trim(RX - 6, GY - 6, 540, 388, ice);
  const center = GX + 264, halfWidth = 236;
  label("БАЛАНС", center, 605, 17, grey, "center");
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
  for (const { x, y, dx, glyph } of prevPack.seams) {
    const X = GX + x * GS - 2,
      Y = GY + y * GS - 2,
      c = glyph === "red" ? red : ice;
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
    msg = "Совместите цветные печати соседних предметов.";
  if (bagState.loadout && bagState.items.reduce((cells, q) => cells + q.w * q.h, 0) > 12)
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
