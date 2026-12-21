import { portrait } from "../art/keepers.js";
import { floors } from "../data/zones.js";
import { g } from "../engine/canvas.js";
import { amber, gold, grey, ice, ink, milk, rect, red, white } from "../engine/draw.js";
import { label } from "../engine/font.js";
import { contactKey } from "../game/contact.js";
import { credits, fee } from "../game/payment.js";
import { menuState } from "../state/menu.js";
import { playState } from "../state/play.js";

import { inscription, relief, trim } from "./frames.js";
import { sealOf } from "./map.js";
import { backdrop, keyName, simpleBtn } from "./widgets.js";

export function contactScreen() {
  const { run, time } = playState;
  const { station, person, since, received, offers, line, pending, completed } = run.contact;
  const active = offers[menuState.selection];
  const broken = received.some((q) => q.hp < 50);
  const t = time - since;
  backdrop(0.92);
  relief(16, 14, 1248, 692, "vault");
  relief(35, 34, 518, 652, "vault");
  rect(54, 53, 480, 614, ink);
  g.save();
  g.imageSmoothingEnabled = false;
  g.drawImage(
    portrait(person.face, t, received.length ? (broken ? -1 : 1) : 0),
    54,
    53 + Math.round(3 * Math.sin(t * 2)),
    480,
    560,
  );
  g.restore();
  trim(54, 53, 480, 614);
  inscription(person.name.toUpperCase(), 294, 631, 24, white, "center");
  sealOf(station, 607, 81, 3);
  inscription(station.name.toUpperCase(), 647, 81, 31, white);
  label(floors[station.level], 1207, 81, 18, amber, "right");
  rect(587, 119, 626, 2, "#8d7158");
  label("«" + line + "»", 586, 163, 22, milk, "left", "", g, 625);
  if (received.length) {
    label(
      received.length > 3
        ? "ПРИНЯТО ПОСЫЛОК   " + received.length
        : "ПРИНЯТО    " + received.map((q) => q.name + " " + q.hp + "%").join("  /  "),
      587,
      212,
      17,
      broken ? red : ice,
      "left",
      "",
      g,
      completed ? 374 : 615,
    );
    label(run.receipt, 587, 244, 20, gold, "left", "", g, 374);
  } else if (!completed) {
    label("БАЛАНС   " + run.coins + " КР", 587, 221, 17, gold);
    label(
      "ЗАКАЗОВ В ПУТИ   " + new Set(pending.map((q) => q.orderId)).size,
      1210,
      221,
      17,
      ice,
      "right",
    );
  } else label("БАЛАНС   " + run.coins + " КР", 587, 221, 17, gold);
  rect(587, 271, 626, 2, "#584941");
  if (completed) simpleBtn(974, 202, 234, keyName("R", "Y") + "  ИТОГИ РЕЙСА", () => contactKey("swap"));
  if (!completed) label("ВЗЯТО  " + run.accepted + " / 5", 1207, 251, 15, grey, "right");
  if (active) {
    const reply = active.parcels[0].reply;
    const title = active.returning ? "ОБРАТНЫЙ ГРУЗ" : reply ? "ТУДА И ОБРАТНО" :
      active.targets.length === 1 ? "ОДИН АДРЕС" : "ДВА АДРЕСА";
    label(title, 587, 320, 20, amber);
    if (reply) {
      sealOf(station, 604, 474);
      label("ОБРАТНО   /   " + station.name.toUpperCase(), 638, 474, 20, white);
      label(reply.name + "   /   " + reply.kg + " КГ", 638, 504, 18, milk);
      label(credits(fee(reply)), 1208, 504, 18, gold, "right");
    }
    active.targets.forEach((s, i) => {
      const y = 380 + 94 * i;
      sealOf(s, 604, y);
      label(s.name.toUpperCase(), 638, y, 20, white);
      label(floors[s.level], 1207, y, 16, grey, "right");
      const cargo = active.parcels.filter((q) => q.to === s.id);
      label(cargo.map((q) => q.name).join("  /  "), 638, y + 30, 18, milk);
      label(credits(cargo.reduce((sum, q) => sum + fee(q), 0)), 1208, y + 30, 18, gold, "right");
    });
    label(active.mass + " КГ   /   ПРИ ПОЛНОЙ ЦЕЛОСТИ", 588, 578, 16, grey);
    label(credits(active.parcels.reduce((sum, q) => sum + fee(q), reply ? fee(reply) : 0)), 1209, 578, 21, ice, "right");
  }
  else label(completed ? "ВСЕ ЗАКАЗЫ ДОСТАВЛЕНЫ" : "ЗАКАЗ УЖЕ ВЫДАН", 588, 353, 20, grey);
  if (station.request)
    label("РОЗЫСК   /   " + station.request.name.toUpperCase() + "   /   150 КР", 588, 601, 15, gold);
  simpleBtn(586, 615, 246, keyName("ESC", "B") + "  ПОЗЖЕ", () => contactKey("back"));
  if (active) simpleBtn(846, 615, 366, keyName("ENTER", "A") + "  ПРИНЯТЬ ЗАКАЗ", () => contactKey("yes"), true);
}
