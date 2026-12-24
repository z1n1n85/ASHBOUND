import { behaviour, leap } from "../enemies/sovereigns.js";
import { orb } from "../../generation/artwork/objects.js";
import { enemyDamage, species } from "../../content/enemies/enemies.js";
import { rumble, sound } from "../audio/audio.js";
import { elevation, hitsPost, move, spaceFree } from "../movement/collision.js";
import { amber } from "../../engine/rendering/draw.js";
import { N, cell, center } from "../world/grid.js";
import { abs, atan2, clamp, cos, dist, floor, max, min, sin } from "../../shared/math.js";
import { pick, rand } from "../../shared/random.js";
import { clear } from "../world/visibility.js";
import { RISE } from "../../content/world/constants.js";
import { evaluatePack } from "../inventory/pack.js";
import { field } from "../navigation/routes.js";
import { breakGear } from "../trading/trade.js";
import { bagState } from "../inventory/bag.js";
import { menuState } from "../../ui/menu.js";
import { playState } from "../player/play.js";
import { sceneState } from "../world/scene.js";
import { worldState } from "../world/world.js";
import { menu } from "../../ui/navigation.js";

function burst(o, color, n = 12) {
  for (let i = 0; i < n; i++)
    worldState.particles.push({
      x: o.x,
      y: o.y,
      z: 0.47,
      vx: (rand() - 0.5) * 3,
      vy: (rand() - 0.5) * 3,
      vz: rand() * 2,
      life: 0.12 + rand() * 0.23,
      color,
    });
}
export function checkDeath() {
  if (playState.player.hp > 0) return false;
  playState.player.hp = 0;
  menu("dead");
  return true;
}
function hurt(n, origin) {
  if (menuState.mode !== "play" || !worldState.zone[cell(playState.player)]) return;
  playState.run.combatEnd = playState.gameTime + 7;
  sceneState.hitDirs.push({
    angle: atan2(origin.y - playState.player.y, origin.x - playState.player.x),
    time: 1.28,
  });
  let a = min(playState.player.armor, n * 0.65);
  playState.player.armor -= a;
  playState.player.hp -= n - a;

  sceneState.hitFX = 0.48;
  sceneState.shake = 0.14;
  playState.player.stability = max(0, playState.player.stability - (playState.brace ? 3 : 12));
  damageCargo(playState.brace ? 1 : 3);
  sound(105, 0.23, "sawtooth", 0.15, 30);
  rumble(120, 0.55);
  checkDeath();
}
function damageCargo(v, crash = v >= 6) {
  let carried = bagState.items.filter((q) => !q.right && q.hp > 0);
  let affected = crash
    ? carried
    : [pick(carried.filter((q) => !q.equip)), pick(carried.filter((q) => q.equip))];
  for (let q of affected)
    if (q) {
      let loss = q.equip
        ? crash
          ? 2 * v
          : v === 1
            ? 4
            : 11
        : Math.ceil(v * (q.fragile ? 2 : 1) * (crash && bagState.perks.safe.has(q) ? 0.5 : 1));
      if (!q.equip && bagState.perks.relics.has(0)) loss = Math.ceil(loss * 0.5);
      const before = q.hp;
      q.hp = max(0, q.hp - loss);
      const notices = (playState.run.damageNotices ??= []);
      const old = notices.find((n) => n.item === q && n.until > playState.time);
      if (old) {
        old.loss += before - q.hp;
        old.until = playState.time + 3;
      } else notices.push({ item: q, loss: before - q.hp, until: playState.time + 3 });
    }
  breakGear();
  bagState.perks = evaluatePack(bagState.items, playState.player.ammo);
}

function makePatrol(e) {
  // Find an unobstructed five-tile beat on the same storey, turning at the ends.
  let high = e.z > RISE * 0.55,
    buffer = worldState.arch.spawnClear[cell(e)],
    best = null;
  let pass = (x, y) => {
    let n = floor(x) + N * floor(y);
    return (
      worldState.zone[n] &&
      !worldState.arch.room[n] &&
      !worldState.arch.ramp[n] &&
      (!high || worldState.arch.deck[n]) &&
      (!buffer || worldState.arch.spawnClear[n]) &&
      spaceFree(x, y, 0.23)
    );
  };
  for (let a of ["x", "y"]) {
    let x = +(a === "x"),
      y = 1 - x;
    function reach(sign) {
      for (let j = 1; j <= 20; j++)
        if (!pass(e.x + sign * j * x * 0.25, e.y + sign * j * y * 0.25)) return (j - 1) * 0.25;
      return 5;
    }
    let l = reach(-1),
      r = reach(1),
      span = min(5, l + r);
    if (!best || span > best.span || (span === best.span && e.phase < 3)) {
      let start = clamp(span * 0.5, span - r, l);
      best = { a, lo: e[a] - start, hi: e[a] + span - start, span, dir: e.phase % 2 < 1 ? 1 : -1 };
    }
  }
  return best;
}
function patrol(e, dt) {
  let beat = e.beat || (e.beat = makePatrol(e)),
    k = beat.a;
  let step = dt * species[e.id].speed * 0.67 * (0.91 + 0.03 * e.phase);
  if (e.boss?.z === 0) {
    // Passive hops have a longer pause and never cause a landing hit.
    const phase = ((e.hopTime || 0) + dt) % 1.24;
    e.hopTime = phase;
    const t = min(1, phase / 0.46);
    e.air = 1.48 * t * (1 - t);
    step = t < 1 ? dt * 3.6 : 0;
  }
  if (beat.dir === 1 ? e[k] >= beat.hi - 0.001 : e[k] <= beat.lo + 0.001) beat.dir *= -1;
  let delta = clamp(e[k] + step * beat.dir, beat.lo, beat.hi) - e[k],
    before = e[k];
  move(e, k === "x" ? delta : 0, k === "y" ? delta : 0, 0.23);
  if (e[k] === before && abs(delta) > 0.001) e.beat = null;
}
function fight(dt) {
  sceneState.hitDirs = sceneState.hitDirs.filter((h) => (h.time -= dt) > 0);
  worldState.navAge -= dt;
  if (worldState.zone[cell(playState.player)] && (worldState.navAge <= 0 || !worldState.nav)) {
    worldState.nav = field(cell(playState.player));
    worldState.navAge = 0.36;
  }
  for (let e of worldState.enemies) {
    if (playState.run.omen === "hush") continue;
    const dark = playState.run.omen === "eclipse";
    e.cd -= dt * (dark ? 1.35 : 1);
    e.hurt -= dt;
    e.active -= dt;
    e.attack = (e.attack || 0) - dt;
    let d = dist(playState.player, e),
      type = e.boss || species[e.id];
    if (!worldState.zone[cell(playState.player)]) {
      e.jump = null;
      e.air = 0;
      e.active = 0;
      e.saw = false;
      e.attack = 0;
      if (d < 24) patrol(e, dt);
      continue;
    }
    const action = e.boss && behaviour(e, d, dt, d < 16 && clear(playState.player, e));
    if (action === "wait") continue;
    if (d > 16 && !e.jump) {
      e.saw = false;
      continue;
    }
    let seen =
      d < (e.boss ? 13 : dark ? 14 : e.tier === 1 ? 7.2 : 10.8) &&
      clear(playState.player, e);
    if (seen) {
      if (!e.saw) e.cd = max(e.cd, 0.6 + 0.08 * e.id);
      e.active = 6;
    }
    e.saw = !!seen;
    if (e.active <= 0 && !e.jump) {
      patrol(e, dt);
      continue;
    }
    if (e.beat && e.boss?.z === 0) e.air = e.hopTime = 0;
    e.beat = null;
    if (e.hurt > 0.08 && e.boss?.z !== 0) continue;
    let ranged = type.shot > 0,
      goal = seen
        ? playState.player
        : center(worldState.nav[cell(e)] > 0 ? worldState.nav[cell(e)] : cell(e));
    if (e.boss?.z === 0) {
      if (playState.gameTime < e.rest || (!e.jump && seen && d < type.reach && e.cd > 0.5)) continue;
      if (!leap(e, goal, dt)) continue;
      d = dist(playState.player, e);
      seen = abs((playState.player.z || 0) - (e.z || 0)) < 0.6 && clear(playState.player, e);
    }
    let a = atan2(goal.y - e.y, goal.x - e.x);
    if (seen && e.cd < 0 && d < type.reach) {
      e.attack = 0.32;
      playState.run.combatEnd = playState.gameTime + 7;
      if (!ranged || d < 1) hurt(enemyDamage(type, e.tier, false), e);
      else {
        worldState.shots.push({
          x: e.x,
          y: e.y,
          z: e.z || 0,
          dz: (((playState.player.z || 0) - (e.z || 0)) * type.shot) / max(0.1, d),
          origin: { x: e.x, y: e.y },
          damage: enemyDamage(type, e.tier, true),
          vx: cos(a) * type.shot,
          vy: sin(a) * type.shot,
          art: orb,
          size: e.id === 3 ? 0.41 : 0.23,
          kind: "ball",
          life: 3,
        });
        sound(420, 0.19, "sine", 0.06, 95);
      }
      if (e.boss?.z === 2 && ranged && d >= 1 && playState.run.shadow > playState.gameTime) {
        const shot = worldState.shots.at(-1);
        for (const offset of [-0.21, 0.21])
          worldState.shots.push({
            ...shot,
            vx: cos(a + offset) * type.shot,
            vy: sin(a + offset) * type.shot,
          });
      }
      e.cd = type.period;
    }
    if (e.sentry || e.boss?.z === 0) continue;
    if (!seen || d > (ranged ? 4.3 : type.reach * 0.75)) {
      let speed = dt * type.speed;
      move(e, cos(a) * speed, sin(a) * speed, 0.23);
    }
    for (let f of worldState.enemies)
      if (!f.sentry && f !== e && abs((e.z || 0) - (f.z || 0)) < 0.6 && abs(f.x - e.x) < 0.55 && abs(f.y - e.y) < 0.55 && dist(f, e) < 0.56)
        move(e, (e.x - f.x) * dt * 3, (e.y - f.y) * dt * 3);
    if (d < 0.58 && abs((e.z || 0) - (playState.player.z || 0)) < 0.6) move(e, (e.x - playState.player.x) * dt * 5, (e.y - playState.player.y) * dt * 5);
  }
  for (let o of worldState.shots) {
    o.x += dt * o.vx;
    o.y += dt * o.vy;
    o.z += dt * o.dz;
    o.life -= dt;
    if (
      worldState.walls[cell(o)] ||
      hitsPost(o.x, o.y, o.z + 0.5) ||
      !worldState.zone[cell(o)] ||
      (worldState.arch.ramp[cell(o)] && o.z + 0.5 < elevation(o.x, o.y)) ||
      (worldState.arch.deck[cell(o)] && abs(o.z + 0.55 - RISE) < 0.1)
    )
      o.life = 0;
    else if (dist(o, playState.player) < 0.36 && abs(o.z - (playState.player.z || 0)) < 0.56)
      o.hit = true;
    if (o.hit) {
      hurt(o.damage, o.origin);
      o.life = 0;
    }
    if (o.life <= 0) burst(o, amber, 5);
  }
  worldState.shots = worldState.shots.filter((o) => o.life > 0);
  for (let q of worldState.particles) {
    q.x += dt * q.vx;
    q.y += dt * q.vy;
    q.z += dt * q.vz;
    q.vz -= dt * 7;
    q.life -= dt;
  }
  worldState.particles = worldState.particles.filter((q) => q.life > 0);
}

export { burst, damageCargo, fight, hurt };
