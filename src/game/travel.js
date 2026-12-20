import { recover } from "./remains.js";
import { distract } from "./sovereigns.js";
import { beginPlacement } from "./trade.js";
import { ri } from "../engine/random.js";
import { supply } from "./weapons.js";
import { floors } from "../data/zones.js";
import { chime, rumble, sound } from "../engine/audio.js";
import { cell } from "../engine/grid.js";
import { PI, atan2, dist, min } from "../engine/math.js";
import { clear } from "../engine/visibility.js";
import { setLevel } from "./layers.js";
import { enterRelay } from "./lift.js";
import { message, play } from "./run.js";
import { atWarden, shopOpen } from "./trade.js";
import { openTerminal } from "./transfer.js";
import { takeLoot } from "./weapons.js";
import { deviceState } from "../state/device.js";
import { menuState } from "../state/menu.js";
import { playState } from "../state/play.js";
import { sceneState } from "../state/scene.js";
import { transitState } from "../state/transit.js";
import { worldState } from "../state/world.js";
import { menu } from "../ui/navigation.js";

function facingExit(o) {
  let door = worldState.arch.rooms.find((b) => dist(b, o) < 1)?.doors[0];
  return door ? atan2(door.y - o.y, door.x - o.x) : PI;
}

function nearSite() {
  return worldState.objects
    .filter(
      (o) =>
        (["gear", "cliff", "lift", "cable", "relic", "cache"].includes(o.kind) ||
          (o.kind === "monument" && !o.used)) &&
        Math.abs((o.z || 0) - (playState.player.z || 0)) < 0.55 &&
        dist(o, playState.player) < (o === worldState.lift ? 1.48 : 1.72) &&
        clear(playState.player, o) &&
        (o !== worldState.lift || worldState.arch.room[cell(playState.player)] === 2),
    )
    .sort((a, b) => dist(playState.player, a) - dist(playState.player, b))[0];
}
function portalName(o) {
  if (o.kind === "cache") return "ВЕРНУТЬ   /   " + o.name.toUpperCase();
  if (o.kind === "relic") return o.item.name.toUpperCase() + "   /   " + o.item.effect.toUpperCase();
  if (o.kind === "monument") return ["КОСНУТЬСЯ ИЗВАЯНИЯ", "ИСПИТЬ ИЗ ЧАШИ", "ОБЫСКАТЬ ОСТОВ"][o.id];
  if (o.kind === "cable")
    return worldState.hasGear ? "ПЕРЕПРАВИТЬСЯ ПО ТРОСУ" : "ДЛЯ ТРОСА НУЖЕН АЛЬПКОМПЛЕКТ";
  return o === worldState.gear
    ? "ВЗЯТЬ АЛЬПКОМПЛЕКТ"
    : o === worldState.lift
      ? !playState.run.relay.powered
        ? "СНЯТЬ ПЕЧАТЬ ЛИФТА"
        : worldState.level
          ? "СПУСТИТЬСЯ В СКЛЕП"
          : "К ЗАСТАВЕ"
      : worldState.level === 2
        ? "СПУСТИТЬСЯ ПО ТРОСУ"
        : !worldState.hasGear
          ? "НУЖЕН АЛЬПКОМПЛЕКТ"
          : "ВЗОЙТИ НА ЗУБЦЫ";
}
function visit() {
  if (playState.fall > 0) return;
  if (openTerminal()) return;
  let o = nearSite();
  if (!o) {
    if (atWarden()) shopOpen();
    else takeLoot();
    return;
  }
  if (o.kind === "cache") return recover(o);
  if (o.kind === "relic") return beginPlacement({ ...o.item }, 0, 0, o);
  if (o.kind === "monument") {
    if (o.id === 1 && playState.player.hp >= 100) return message("ЧАША ЖДЁТ РАНЕНОГО");
    o.used = true;
    distract(o);
    if (o.id === 0) {
      message("НА КЛИНКЕ ВАШЕ ИМЯ. ПОД НИМ ЕЩЁ ОДНО.", 3.8);
      sound(72, 2, "triangle", 0.13, 110);
    }
    if (o.id === 1) {
      const hp = min(25, 100 - playState.player.hp);
      playState.player.hp += hp;
      message("ЖИВАЯ ВОДА   +" + Math.ceil(hp) + " ОЗ");
      chime();
    }
    if (o.id === 2) {
      const drop = ri(3);
      supply({ x: (o.x + playState.player.x) / 2, y: (o.y + playState.player.y) / 2 }, drop);
      message("В ОСТОВЕ   /   " + ["ПАТРОНЫ", "АПТЕЧКА", "БРОНЯ"][drop]);
      sound(91, 0.4);
    }
    return;
  }
  if (o.kind === "cable") {
    if (distract(o) && !worldState.hasGear) return message("ЗВОН ТРОСА   /   ОН ИДЁТ НА ЗВУК");
    if (!worldState.hasGear) return message("НАЙДИТЕ КОМПЛЕКТ   /   К НА КАРТЕ");
    Object.assign(playState.player, o.end, {
      z: 0,
      inv: 1.5,
      angle: atan2(o.end.y - o.y, o.end.x - o.x),
    });
    sound(550, 0.65, "triangle", 0.14, 64);
    rumble(300, 0.34);
    sceneState.shake = 0.16;
    message("ПЕРЕПРАВА   /   ТРОС ВЫДЕРЖАЛ");
    return;
  }
  if (o === worldState.gear) {
    worldState.hasGear = true;
    worldState.objects.splice(worldState.objects.indexOf(worldState.gear), 1);
    message("АЛЬПКОМПЛЕКТ ПОЛУЧЕН");
    chime();
    return;
  }
  if (o === worldState.lift && !playState.run.relay.powered) {
    enterRelay();
    return;
  }
  if (o === worldState.lift || worldState.level === 2 || worldState.anchored) {
    travel(worldState.level === 1 ? (o === worldState.lift ? 0 : 2) : 1);
    return;
  }
  if (!worldState.hasGear) {
    message("НАЙДИТЕ КОМПЛЕКТ   /   К НА КАРТЕ");
    return;
  }
  transitState.climb =
    transitState.climbTime =
    transitState.climbLock =
    transitState.climbPhase =
    transitState.misses =
      0;
  menu("climb");
}
function travel(z) {
  transitState.transitTo = z;
  transitState.transitFrom = worldState.level;
  transitState.transit = 0;
  if (min(z, worldState.level) === 0) {
    playState.player.angle = atan2(
      worldState.lift.y - playState.player.y,
      worldState.lift.x - playState.player.x,
    );
    playState.aim = 0;
    playState.moving = 0;
    playState.sprint = false;
    sceneState.shake = 0;
    menuState.mode = "transit";
    deviceState.keys.clear();
    deviceState.mouseFire = false;
    rumble(275, 0.38);
  } else menu("transit");
  sound(54, 0.95, "triangle", 0.13, 145);
}
function arrive() {
  let gate =
    transitState.transitTo === 2 || transitState.transitFrom === 2 ? worldState.cliff : worldState.lift;
  setLevel(transitState.transitTo);
  playState.player.x = gate.x;
  playState.player.y = gate.y;
  for (let d of worldState.arch.doors) {
    d.open = 0;
    d.want = false;
  }
  playState.player.inv = 1.2;
  playState.player.angle = facingExit(playState.player);
  play();
  message(floors[worldState.level], 1.6);
}

export { arrive, facingExit, nearSite, portalName, travel, visit };
