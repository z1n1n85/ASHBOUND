import { movePlayer } from "../features/movement/movement.js";
import { pitchAfter, updateLean } from "../features/movement/aim.js";
import { cursorStep } from "../features/navigation/pins.js";
import { replenishOnEntry } from "../features/enemies/bestiary.js";
import { recordStep } from "../features/navigation/scan.js";
import { freeSprint } from "../features/inventory/pack.js";
import { stepOmen } from "../features/exploration/omens.js";
import { rand } from "../shared/random.js";

import { hiss, rumble, scoreMusic, sound } from "../features/audio/audio.js";
import { doorStep, move } from "../features/movement/collision.js";
import { cell } from "../features/world/grid.js";
import { axis, btn, controller } from "../features/player/input.js";
import { PI, TAU, abs, clamp, cos, floor, hypot, max, min, round, sin, wrap } from "../shared/math.js";
import { checkDeath, damageCargo, fight } from "../features/combat/combat.js";
import { message, start } from "./session.js";
import { arrive, travel } from "../features/movement/travel.js";
import { collectAmmo, fireWeapon } from "../features/combat/weapons.js";
import { bagState } from "../features/inventory/bag.js";
import { deviceState } from "../features/player/device.js";
import { menuState } from "../ui/menu.js";
import { playState } from "../features/player/play.js";
import { sceneState } from "../features/world/scene.js";
import { transitState } from "../features/movement/transit.js";
import { worldState } from "../features/world/world.js";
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
  if (deviceState.mouseFire || deviceState.keys.has("Space") || btn(7)) fireWeapon();
  fight(dt);
  if (menuState.mode === "play") collectAmmo();
}

export { update };
