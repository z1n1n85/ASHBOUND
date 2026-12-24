import { freeSprint } from "../../features/inventory/pack.js";
import { satchel } from "../../generation/artwork/echo.js";
import { arms } from "../../generation/artwork/weapons.js";
import { omens } from "../../features/exploration/omens.js";
import { themes } from "../../generation/artwork/world.js";
import { wardens } from "../../content/stations/merchants.js";
import { ammoCaps, ammoPack, gunCol, lootNames, weapons } from "../../content/weapons/weapons.js";
import { floors } from "../../content/biomes/zones.js";
import { g } from "../../engine/rendering/canvas.js";
import { amber, gold, grey, ice, ink, milk, path, rect, red, white } from "../../engine/rendering/draw.js";
import { head, label } from "../../engine/rendering/font.js";
import { cell } from "../../features/world/grid.js";
import { PI, cos, min, round, sin, wrap } from "../../shared/math.js";

import { atWarden, weaponItem } from "../../features/trading/trade.js";
import { nearSite, portalName } from "../../features/movement/travel.js";
import { nearbyLoot } from "../../features/combat/weapons.js";
import { bagState } from "../../features/inventory/bag.js";
import { deviceState } from "../../features/player/device.js";
import { menuState } from "../menu.js";
import { playState } from "../../features/player/play.js";
import { sceneState } from "../../features/world/scene.js";
import { worldState } from "../../features/world/world.js";
import { casing, inscription } from "../components/frames.js";
import { holo } from "../components/hologram.js";

import { showWeakness } from "./target.js";
import { bar, keyName } from "../components/widgets.js";
import { withinReach } from "../../features/interaction/shelter.js";
import { nearbyStation } from "../../features/contracts/contact.js";
import { keepers } from "../../content/stations/keepers.js";
import { scanCharge } from "../../features/navigation/scan.js";
import { visor } from "./visor.js";

function hud() {
  if (worldState.level === 2 && playState.run.shadow > playState.gameTime)
    rect(0, 0, 1280, 720, "#150c24a5");
  const omen = playState.run.omen;
  if (omen) {
    if (omen === "eclipse") rect(0, 0, 1280, 720, "#150c24a0");
    if (omen === "ash") rect(0, 0, 1280, 720, "#ac8e754a");
    if (omen === "hush") rect(0, 0, 1280, 720, "#56749433");
    holo(omens[omen][0], 640, 31, 332, 30, 17, omen === "eclipse" ? red : ice);
  }
  visor();
  const dest = nearbyStation();
  casing(24, 24, 345, 84);
  rect(28, 42, 3, 48, gold);
  label(floors[worldState.level] + "     " + playState.run.coins + " КР", 44, 46, 16, grey);
  inscription(themes[worldState.level].name.toUpperCase(), 44, 80, 21);
  const charge = scanCharge();
  if (charge < 1) {
    rect(35, 112, 221, 30, ink);
    label("СКАНЕР", 45, 127, 16, ice);
    bar(112, 121, 134, 12, charge, ice, 8);
  }
  if (playState.run.coinTime > playState.time)
    holo("+" + playState.run.lastCoin + " КР", 322, 128, 114, 30, 17, gold);
  if (playState.fall <= 0) showWeakness();
  g.save();
  g.translate(sceneState.crossX - 640, 0);
  let y = sceneState.crossY,
    d = playState.brace ? 7 : 13 + sceneState.kick * 7;
  if (worldState.zone[cell(playState.player)] && playState.fall <= 0) {
    for (let i of [-1, 1]) {
      rect(639 + i * d - (i < 0 ? 8 : 0), y - 2, 10, 4, ink);
      rect(638, y + i * d - (i < 0 ? 8 : 0) - 1, 4, 10, ink);
      rect(640 + i * d - (i < 0 ? 8 : 0), y - 1, 8, 2, white);
      rect(639, y + i * d - (i < 0 ? 8 : 0), 2, 8, white);
    }
    rect(638, y - 2, 5, 5, ink);
    rect(639, y - 1, 3, 3, gold);
  }
  if (sceneState.killMark > 0)
    for (let i of [-1, 1])
      for (let j of [-1, 1]) path([640 + 7 * i, y + 7 * j, 640 + 17 * i, y + 17 * j], red, g, 3);

  g.restore();
  let loc = nearSite(),
    loot = nearbyLoot(),
    canDeliver = dest && bagState.items.some((q) => worldState.stops[q.to] === dest);
  if (atWarden()) {
    holo(
      "[" + keyName("G", "X") + "]  " + wardens[worldState.level].name.toUpperCase() + "   /   ТОРГ",
      640,
      415,
      468,
      38,
      18,
    );
  }
  if (withinReach("cartograph"))
    holo("[" + keyName("M", "X") + "]  КАРТА ВЫСОТ", 640, 486, 370, 42, 20, ice);
  let prompt = dest
    ? (canDeliver ? "ПЕРЕДАТЬ  /  " : "") + keepers[dest.name].name.toUpperCase()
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
    holo("[" + keyName("E", "A") + "]  " + prompt, 640, 486, 560, 42, 20);
  }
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
    holo(name, X, Y, 128, 30, 18, red);
    g.restore();
  }

  if (menuState.alertTime > 0 && !sceneState.hitDirs.length) {
    holo(menuState.alert, 640, 134, 510, 36, 17);
  }

  casing(24, 578, 323, 118);
  rect(28, 596, 3, 60, red);
  rect(49, 603, 26, 8, red);
  rect(58, 594, 8, 26, red);
  head(Math.ceil(playState.player.hp), 89, 608, 34, white);
  path([175, 595, 199, 595, 197, 613, 187, 621, 177, 613], ice);
  head(Math.ceil(playState.player.armor), 212, 608, 30, white);
  bar(48, 627, 273, 27, playState.player.hp / 100, red, 10);
  const unlimited = freeSprint(bagState.perks, omen);
  bar(48, 661, unlimited ? 250 : 273, 18, playState.player.stamina / 100, "#93b28a", 10);
  if (unlimited) {
    rect(301, 661, 20, 18, ink);
    rect(305, 669, 11, 3, "#93b28a");
    rect(309, 665, 3, 11, "#93b28a");
  }
  casing(931, 600, 323, 96);
  rect(1247, 618, 3, 60, amber);
  const weapon = arms[playState.player.gun];
  if (weapon) {
    g.save();
    g.imageSmoothingEnabled = false;
    g.drawImage(weapon, 955, 610, 108, 45);
    g.restore();
  } else label("—", 959, 629, 21, grey);
  head(
    playState.player.gun === weapons.length
      ? "—"
      : playState.player.gun === 3
        ? "∞"
        : playState.player.ammo[playState.player.gun],
    1231,
    629,
    40,
    gold,
    "right",
  );
  label(keyName("Q", "LB/RB"), 951, 672, 15, milk);
  for (let i = 0; i < weapons.length; i++) {
    let x = 1021 + i * 54;
    rect(x, 658, 40, 28, i === playState.player.gun ? gunCol[i] : "#252227");
    label(
      !weaponItem(i) ? "—" : i === 3 ? "∞" : playState.player.ammo[i],
      x + 20,
      673,
      16,
      i === playState.player.gun ? ink : milk,
      "center",
    );
  }
  const atRisk = playState.player.stability < 35;
  casing(931, 511, 323, 79);
  label(keyName("TAB", "Y"), 953, 534, 17, white);
  g.save();
  g.imageSmoothingEnabled = false;
  g.drawImage(satchel, 0, 10, 46, 40, 997, 521, 30, 26);
  g.restore();
  label(bagState.bagMass + " КГ", 1230, 534, 18, gold, "right");
  bar(
    953,
    553,
    277,
    21,
    playState.player.stability / 100,
    atRisk ? red : gold,
    15,
  );
  const takingDamage = sceneState.hitDirs.length > 0;
  if (playState.fall <= 0 && (atRisk || (worldState.windHere && !takingDamage))) {
    holo(
      (worldState.windHere ? "БОКОВОЙ ВЕТЕР   /   " : "") + keyName("C / ПКМ", "LT") + "  БАЛАНС",
      640,
      takingDamage ? 630 : 566,
      570,
      48,
      24,
      atRisk ? red : playState.brace ? ice : gold,
    );
  }
  let capture = !deviceState.usingPad && !document.pointerLockElement;
  if (capture) label("ЛКМ  •  ЗАХВАТ МЫШИ", 640, 687, 16, white, "center");
}

export { hud };
