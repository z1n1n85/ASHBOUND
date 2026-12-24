import { movePlayer } from "./movement.js";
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
  const previousTile = cell(playState.player);
  movePlayer(dt);
  replenishOnEntry(worldState, previousTile, cell(playState.player));
  if (deviceState.mouseFire || key("Space") || btn(7)) fireWeapon();
  fight(dt);
  if (menuState.mode === "play") collectAmmo();
}

export { update };
