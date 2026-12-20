import { portrait } from "../art/keepers.js";
import { floors } from "../data/zones.js";
import { g } from "../engine/canvas.js";
import { amber, gold, grey, ice, ink, milk, rect, red, white } from "../engine/draw.js";
import { label } from "../engine/font.js";
import { contactKey } from "../game/contact.js";
import { credits, fee } from "../game/payment.js";
import { menuState } from "../state/menu.js";
import { playState } from "../state/play.js";
import { worldState } from "../state/world.js";
import { inscription, relief, trim } from "./frames.js";
import { sealOf } from "./map.js";
import { backdrop, keyName, simpleBtn } from "./widgets.js";

export function contactScreen() {
  const { run, leg, time } = playState;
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
      "ПРИНЯТО    " + received.map((q) => q.name + " " + q.hp + "%").join("  /  "),
      587,
      212,
      17,
      broken ? red : ice,
    );
    label(run.receipt, 587, 244, 20, gold);
  } else label("БАЛАНС   " + run.coins + " КР", 587, 221, 17, gold);
  rect(587, 271, 626, 2, "#584941");
  if (active) {
    label(offers.length > 1 ? "ВЫБЕРИТЕ ЗАКАЗ" : "ЗАКАЗ", 587, 303, 18, amber);
    if (offers.length > 1) label(keyName("← →", "КРЕСТОВИНА ← →"), 1209, 303, 17, grey, "right");
    offers.forEach(({ targets }, i) =>
      simpleBtn(
        587 + i * 319,
        329,
        offers.length === 1 ? 626 : 307,
        targets.length === 1 ? "ОДИН АДРЕС" : "ДВА АДРЕСА",
        () => {
          menuState.selection = i;
        },
        i === menuState.selection,
      ),
    );
    if (offers.length > 1) rect(599 + menuState.selection * 319, 372, 283, 3, ice);
    active.targets.forEach((s, i) => {
      const y = 415 + 86 * i;
      sealOf(s, 604, y);
      label(s.name.toUpperCase(), 638, y, 20, white);
      label(floors[s.level], 1207, y, 16, grey, "right");
      const cargo = active.parcels.filter((q) => q.to === leg + i + 1);
      label(cargo.map((q) => q.name).join("  /  "), 638, y + 30, 18, milk);
      label(credits(cargo.reduce((sum, q) => sum + fee(q), 0)), 1208, y + 30, 18, gold, "right");
    });
    label(active.mass + " КГ   /   ПРИ ПОЛНОЙ ЦЕЛОСТИ", 588, 578, 16, grey);
    label(credits(active.parcels.reduce((sum, q) => sum + fee(q), 0)), 1209, 578, 21, ice, "right");
  } else if (completed) {
    inscription("ПЕЧАТЬ СНЯТА", 587, 373, 32, amber);
    label("Все четыре пункта получили груз.", 587, 428, 20, milk);
  } else if (pending.length) {
    label("ГРУЗ В ПУТИ", 587, 327, 20, amber);
    const targets = [...new Set(pending.map((q) => q.to))];
    targets.forEach((index, j) => {
      const s = worldState.stops[index],
        y = 390 + j * 62;
      sealOf(s, 606, y);
      label(s.name.toUpperCase(), 642, y, 20, milk);
      label(floors[s.level], 1210, y, 17, grey, "right");
    });
    label("Сначала доставьте оставшийся груз.", 587, 535, 18, grey);
  } else label("Для этого пункта возьмите заказ на другой станции.", 587, 388, 19, milk);
  if (active)
    simpleBtn(586, 615, 246, keyName("ESC", "B") + (leg ? "  ПОЗЖЕ" : "  В МЕНЮ"), () =>
      contactKey("back"),
    );
  simpleBtn(
    active ? 846 : 587,
    615,
    active ? 366 : 625,
    keyName("ENTER", "A") + (active ? "  ПРИНЯТЬ ЗАКАЗ" : completed ? "  ИТОГИ РЕЙСА" : "  ПРОДОЛЖИТЬ"),
    () => contactKey("yes"),
    true,
  );
}
