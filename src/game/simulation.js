import { pitchAfter, updateLean } from "../engine/aim.js";
import { cursorStep } from "./pins.js";
import { replenishOnEntry } from "./bestiary.js";
import { recordStep } from "./scan.js";
import { freeSprint } from "./pack.js";
import { stepOmen } from "./omens.js";
import { rand } from "../engine/random.js";

import { hiss, rumble, scoreMusic, sound } from "../engine/audio.js";
import { doorStep, move } from "../engine/collision.js";
import { cell } from "../engine/grid.js";
import { axis, btn, controller } from "../engine/input.js";
import { PI, TAU, abs, clamp, cos, floor, hypot, max, min, round, sin, wrap } from "../engine/math.js";
import { checkDeath, damageCargo, fight } from "./combat.js";
import { message, start } from "./run.js";
import { arrive, travel } from "./travel.js";
import { collectAmmo, fireWeapon } from "./weapons.js";
import { bagState } from "../state/bag.js";
import { deviceState } from "../state/device.js";
import { menuState } from "../state/menu.js";
import { playState } from "../state/play.js";
import { sceneState } from "../state/scene.js";
import { transitState } from "../state/transit.js";
import { worldState } from "../state/world.js";
import { menu } from "../ui/navigation.js";

function update(dt) {
  playState.time += dt;
  controller();
  scoreMusic();
  menuState.alertTime -= dt;
  if(menuState.mode!=="play" && playState.run){playState.run.press=null;playState.run.reader=0;}
  if (menuState.mode === "intro") {
    menuState.introTime += dt;
    if (menuState.introTime >= 15) start();
    return;
  }
  if (menuState.mode === "relay") {
    if (playState.run.relay.powered && (playState.run.relay.delay -= dt) <= 0)
      travel(worldState.level ? 0 : 1);
    return;
  }
  if (menuState.mode === "climb") {
    transitState.climbTime += dt;
    transitState.climbPhase +=
      (dt * TAU) / (2.9 - transitState.climb * 0.1 + min(2, transitState.misses) * 0.22);
    return;
  }
  if (menuState.mode === "transit") {
    doorStep(dt, true);
    transitState.transit +=
      dt * (min(transitState.transitFrom, transitState.transitTo) === 0 ? 0.43 : 0.85);
    if (transitState.transit >= 1) arrive();
    return;
  }
  if(menuState.mode==="map"){
    const held=k=>+deviceState.keys.has(k);
    cursorStep((axis(0)+held("KeyD")-held("KeyA"))*200*dt,(axis(1)+held("KeyS")-held("KeyW"))*200*dt);
  }
  if(menuState.mode!=="play")return;
  const run=playState.run;
  const raised=run.press!=null && playState.time-run.press>=0.24;
  run.reader=clamp((run.reader||0)+(raised?1:-1)*dt*7,0,1);
  playState.gameTime += dt;
  recordStep();
  const warning = stepOmen(playState.run, dt, worldState.zone[cell(playState.player)], rand);
  if (warning) {
    sound(92, 0.9, "triangle", 0.13, 42);
    message(warning.toUpperCase(), 3);
  }

  doorStep(dt);
  playState.fall = max(0, playState.fall - dt);

  playState.player.cd -= dt;
  sceneState.flash -= dt;
  sceneState.hitFX -= dt;
  playState.lockFire -= dt;
  sceneState.shake -= dt;
  sceneState.killMark -= dt;
  sceneState.kick = max(0, sceneState.kick - dt * (playState.player.gun ? 8 : 3.25));
  let key = (k) => +deviceState.keys.has(k),
    x = key("KeyD") - key("KeyA") + axis(0),
    y = key("KeyW") - key("KeyS") + key("ArrowUp") - key("ArrowDown") - axis(1),
    m = max(1, hypot(x, y));
  x /= m;
  y /= m;
  playState.brace = deviceState.mouseAim || key("KeyC") || btn(6);
  playState.lean = updateLean(playState.lean, bagState.bias, playState.brace, dt);
  let turn = axis(2);
  playState.player.angle = wrap(
    playState.player.angle +
      dt *
        (playState.brace ? 1.28 : 2.65) *
        (key("ArrowRight") - key("ArrowLeft") + 0.45 * turn + 0.55 * turn ** 3),
  );
  const tilt = axis(3);
  const vertical = key("PageUp") - key("PageDown") - 0.55 * tilt - 0.45 * tilt ** 3;
  playState.aim = pitchAfter(playState.aim, vertical * dt * (playState.brace ? 0.94 : 1.85));
  if (playState.fall > 0) {
    x = y = 0;
  }
  playState.moving = hypot(x, y);
  if (playState.player.stamina > 25) playState.exhausted = false;
  playState.sprint =
    (key("ShiftLeft") || key("ShiftRight") || btn(10) || btn(1)) &&
    !playState.brace &&
    playState.moving > 0.2 &&
    !playState.exhausted;
  playState.player.stamina = clamp(
    playState.player.stamina +
      dt *
        (playState.sprint && !freeSprint(bagState.perks, playState.run.omen)
          ? -12 - bagState.bagMass * 0.22
          : 13),
    0,
    100,
  );
  if (playState.player.stamina === 0) playState.exhausted = true;
  let lastWind = worldState.windHere;
  const tile=cell(playState.player);
  worldState.windHere = playState.run.omen === "ash" ? 1 : (playState.player.z>1 && worldState.arch.exposed[tile]) || worldState.wind[tile];
  if (worldState.windHere && !lastWind) {
    hiss(0.7, 0.044);
    rumble(100, 0.15);
  }
  let balance = abs(bagState.bias) * 32 + bagState.sway * 13 + bagState.bagMass * 0.19;
  let gust =
    worldState.windHere && !playState.brace ? (12 + balance) * (playState.sprint ? 1.85 : 1) : 0;
  playState.player.stability = clamp(
    playState.player.stability +
      dt *
        ((playState.brace
          ? 31
          : playState.sprint
            ? -balance * (bagState.perks.base ? 0.75 : 1)
            : 12 - abs(bagState.bias) * playState.moving * 15) -
          gust * (bagState.perks.base ? 0.75 : 1)),
    0,
    100,
  );
  if (playState.player.stability < 1 && playState.fall <= 0) {
    let loss = 8 + round(bagState.bagMass / 6);
    playState.fall = 1.24;
    playState.fallSide = bagState.bias < 0 ? -1 : 1;
    playState.player.hp = max(0, playState.player.hp - loss);
    playState.player.stamina = 0;
    playState.exhausted = true;
    playState.player.stability = 52;

    sceneState.hitFX = 0.46;
    sceneState.hitDirs = [];
    damageCargo(9);
    message("ПАДЕНИЕ   −" + loss + " ЗДОРОВЬЯ", 1.7);
    sceneState.shake = 0.19;
    rumble(310, 0.78);
    sound(84, 0.45, "sawtooth", 0.22, 24);
    hiss(0.52, 0.29);
    if (checkDeath()) return;
  }
  let speed =
      (4.22 - bagState.bagMass * 0.027) *
      (playState.sprint ? 1.58 : playState.brace ? 0.69 : worldState.windHere ? 0.83 : 1) *
      dt,
    side = x + (playState.brace ? 0 : bagState.bias * abs(y) * (playState.sprint ? 0.31 : 0.12));
  let last = playState.walk;
  playState.walk += playState.moving * speed * 3.2;
  if (floor(last / PI) !== floor(playState.walk / PI)) {
    hiss(0.086, 0.032);
    sound(73, 0.095, "sine", 0.04, 34);
  }
  let drift =
    playState.brace || playState.fall > 0
      ? 0
      : worldState.windHere *
        dt *
        (0.22 + 0.12 * sin(playState.gameTime * 4) + abs(bagState.bias) * 0.45);
  move(
    playState.player,
    (cos(playState.player.angle) * y - sin(playState.player.angle) * side) * speed + drift,
    (sin(playState.player.angle) * y + cos(playState.player.angle) * side) * speed,
  );
  replenishOnEntry(worldState, tile, cell(playState.player));
  if (deviceState.mouseFire || key("Space") || btn(7)) fireWeapon();
  fight(dt);
  if (menuState.mode === "play") collectAmmo();
}

export { update };
