import { themes } from "../art/world.js";
import { wardens } from "../data/merchants.js";
import { ammoCaps, ammoPack, gunCol, lootNames, weapons } from "../data/weapons.js";
import { floors, zoneCol, zones } from "../data/zones.js";
import { g } from "../engine/canvas.js";
import { amber, gold, grey, ice, ink, milk, path, rect, red, white } from "../engine/draw.js";
import { head, label } from "../engine/font.js";
import { cell } from "../engine/grid.js";
import { PI, cos, dist, min, round, sin, wrap } from "../engine/math.js";
import { clear } from "../engine/visibility.js";
import { RISE } from "../game/architecture.js";
import { atWarden, weaponItem } from "../game/trade.js";
import { nearSite, portalName } from "../game/travel.js";
import { nearbyLoot } from "../game/weapons.js";
import { bagState } from "../state/bag.js";
import { deviceState } from "../state/device.js";
import { menuState } from "../state/menu.js";
import { playState } from "../state/play.js";
import { sceneState } from "../state/scene.js";
import { worldState } from "../state/world.js";
import { casing, inscription, relief } from "./frames.js";
import { mapView } from "./map.js";
import { showWeakness } from "./target.js";
import { bar, keyName } from "./widgets.js";

function hud() {
  let dest = bagState.items
      .map((q) => worldState.stops[q.to])
      .find(
        (s) =>
          s &&
          s.level === worldState.level &&
          dist(s, playState.player) <= 1.7 &&
          clear(playState.player, s),
      ),
    near = !!dest;
  casing(24, 24, 345, 84);
  rect(28, 42, 3, 48, gold);
  label(floors[worldState.level] + "     " + playState.run.coins + " КР", 44, 46, 16, grey);
  inscription(themes[worldState.level].name.toUpperCase(), 44, 80, 21);
  rect(24, 111, 234, 34, "#100e11ed");
  label("ДОСТАВКА   " + (playState.leg + 1) + " / 4", 39, 127, 17, white);
  casing(1047, 15, 217, 246);
  mapView(1056, 24, 11.5, true);
  label(keyName("M", "VIEW") + "  КАРТА", 1155, 238, 17, milk, "center");
  if (playState.run.brokenTime > playState.time) {
    rect(383, 69, 514, 36, ink);
    label("УТРАЧЕНО   /   " + playState.run.broken, 640, 87, 17, red, "center", "", g, 492);
  }
  if (playState.run.coinTime > playState.time)
    label("+" + playState.run.lastCoin + " КР", 302, 128, 19, gold, "center");
  if (playState.fall <= 0) showWeakness();
  let y = sceneState.crossY,
    d = playState.brace ? 7 : 13 + sceneState.kick * 7;
  if (worldState.zone[cell(playState.player)] && playState.fall <= 0) {
    for (let i of [-1, 1]) {
      rect(640 + i * d - (i < 0 ? 8 : 0), y - 1, 8, 2, white);
      rect(639, y + i * d - (i < 0 ? 8 : 0), 2, 8, white);
    }
    rect(639, y - 1, 3, 3, gold);
  }
  if (sceneState.killMark > 0)
    for (let i of [-1, 1])
      for (let j of [-1, 1]) path([640 + 7 * i, y + 7 * j, 640 + 17 * i, y + 17 * j], red, g, 3);

  let loc = nearSite(),
    loot = nearbyLoot(),
    canDeliver = near;
  let localStation = worldState.stops.find(
    (s) =>
      s.level === worldState.level &&
      worldState.arch.room[cell(playState.player)] === 1 &&
      dist(s, playState.player) < 3.7 &&
      clear(playState.player, s),
  );
  if (atWarden()) {
    relief(406, 391, 468, 47, "button");
    label(
      "[" + keyName("G", "X") + "]  " + wardens[worldState.level].name.toUpperCase() + "   /   ТОРГ",
      640,
      415,
      18,
      white,
      "center",
    );
  }
  let prompt = canDeliver
    ? "ТЕРМИНАЛ  /  " + dest.name.toUpperCase()
    : loc
      ? portalName(loc)
      : loot
        ? "ПОДОБРАТЬ  /  " +
          (loot.id === 0
            ? weapons[loot.ammo] +
              " +" +
              min(ammoCaps[loot.ammo] - playState.player.ammo[loot.ammo], ammoPack[loot.ammo])
            : lootNames[loot.id])
        : "";
  if (prompt && !sceneState.hitDirs.length && playState.fall <= 0) {
    relief(370, 458, 540, 54, "lit");
    head("[" + keyName("E", "A") + "]  " + prompt, 640, 486, 20, "#eacf9b", "center");
  }
  let z = worldState.zone[cell(playState.player)];
  rect(24, 149, 234, 37, "#100e11ed");
  label(
    localStation
      ? "СТ. " + localStation.name.toUpperCase()
      : worldState.arch.room[cell(playState.player)] === 2
        ? "ЛИФТ"
        : !z
          ? "УБЕЖИЩЕ"
          : playState.player.z >= RISE - 0.01
            ? "ЭТАЖ 2  /  " + zones[z]
            : zones[z],
    39,
    170,
    16,
    zoneCol[z],
  );
  for (let h of sceneState.hitDirs) {
    let a = wrap(h.angle - playState.player.angle);
    g.save();
    g.globalAlpha = min(1, h.time * 2);
    g.translate(640, 360);
    g.rotate(a);
    path([-87, -166, 0, -203, 87, -166, 0, -181], "#ef2433");
    path([-21, -187, 0, -210, 21, -187], white);
    g.rotate(-a);
    let name = ["СПЕРЕДИ", "СПРАВА", "СЗАДИ", "СЛЕВА"][(round(a / (PI / 2)) + 4) % 4],
      X = sin(a) * 234,
      Y = -cos(a) * 218;
    rect(X - 60, Y - 14, 120, 28, "#690f1a");
    label(name, X, Y + 1, 19, white, "center");
    g.restore();
  }

  if (menuState.alertTime > 0 && !sceneState.hitDirs.length) {
    rect(390, 115, 500, 36, "#081117dd");
    label(menuState.alert, 640, 134, 17, milk, "center", "", g, 492);
  }

  casing(24, 600, 323, 96);
  rect(28, 618, 3, 60, red);
  rect(49, 625, 26, 8, red);
  rect(58, 616, 8, 26, red);
  head(Math.ceil(playState.player.hp), 89, 630, 34, white);
  path([175, 617, 199, 617, 197, 635, 187, 643, 177, 635], ice);
  head(Math.ceil(playState.player.armor), 212, 630, 30, white);
  bar(48, 655, 273, 9, playState.player.hp / 100, red, 10);
  bar(48, 673, 273, 6, playState.player.stamina / 100, playState.exhausted ? red : ice, 10);
  casing(931, 600, 323, 96);
  rect(1247, 618, 3, 60, amber);
  label(
    weapons[playState.player.gun] || "БЕЗ ОРУЖИЯ",
    953,
    629,
    21,
    gunCol[playState.player.gun] || grey,
  );
  head(
    playState.player.gun === 5
      ? "—"
      : playState.player.gun === 4
        ? "∞"
        : playState.player.ammo[playState.player.gun],
    1231,
    629,
    40,
    gold,
    "right",
  );
  label(keyName("Q", "LB/RB"), 951, 672, 15, milk);
  for (let i = 0; i < 5; i++) {
    let x = 1009 + i * 45;
    rect(x, 658, 40, 28, i === playState.player.gun ? gunCol[i] : "#252227");
    label(
      !weaponItem(i) ? "—" : i === 4 ? "∞" : playState.player.ammo[i],
      x + 20,
      673,
      16,
      i === playState.player.gun ? ink : milk,
      "center",
    );
  }
  casing(931, 528, 323, 62);
  label(keyName("TAB", "Y") + "  РЮКЗАК", 953, 549, 17, white);
  label(bagState.bagMass + " КГ", 1230, 549, 18, gold, "right");
  bar(
    953,
    568,
    277,
    7,
    playState.player.stability / 100,
    playState.player.stability < 35 ? red : gold,
    15,
  );
  if (
    (playState.player.stability < 35 || worldState.windHere) &&
    playState.fall <= 0 &&
    !sceneState.hitDirs.length
  ) {
    rect(398, 546, 484, 38, ink);
    label(
      (worldState.windHere ? "БОКОВОЙ ВЕТЕР   /   " : "") + keyName("C / ПКМ", "LT") + "  БАЛАНС",
      640,
      566,
      19,
      playState.brace ? ice : gold,
      "center",
    );
  }
  let capture = !deviceState.usingPad && !document.pointerLockElement;
  if (capture) label("ЛКМ  •  ЗАХВАТ МЫШИ", 640, 687, 16, white, "center");
}

export { hud };
