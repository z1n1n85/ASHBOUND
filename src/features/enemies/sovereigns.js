import { hearts, lords, tokens } from "../../generation/artwork/sovereigns.js";
import { cell, center, D, N } from "../world/grid.js";
import { geometry } from "../../engine/physics/geometry.js";
import { sound } from "../audio/audio.js";
import { move } from "../movement/collision.js";
import { dist } from "../../shared/math.js";
import { playState as game } from "../player/play.js";
import { worldState as w } from "../world/world.js";

const profiles = [
  ["УТОПЛЕННЫЙ НАСТОЯТЕЛЬ", 1770, 8, 1.15, 0, 38, 1.85, "Печать глубин", "Урон грузу −50%"],
  ["ПОСЛЕДНИЙ ВСАДНИК", 1920, 1.55, 1.9, 0, 25, 1.65, "Стремя", "Бег без усталости"],
  ["СЕРАФИМ ЧЁРНОГО СОЛНЦА", 1650, 1.04, 2.4, 4.2, 17, 12, "Осколок солнца", "Урон оружия +25%"],
];
export function appoint(z, B, candidate) {
  const [name, hp, speed, period, shot, damage, reach, relic, effect] = profiles[z];
  const street = w.enemies.filter((e) => !e.sentry && e.tier === 1);
  const e = candidate ||
    street.sort((a, b) => dist(a, B.areas[0].rooms[0]) - dist(b, B.areas[0].rooms[0]))[0] ||
    w.enemies.find((e) => e.id !== 3 && !e.sentry);
  if (!e) return;
  Object.assign(e, {
    id: 0,
    boss: { z, name, speed, period, shot, damage, reach, relic, effect },
    hp,
    maxHp: hp,
    frames: lords[z],
    size: [1.86, 1.74, 1.74][z],
    clock: 0,
    beat: null,
  });
  B.lord = e;
}
export function legacy(e) {
  const { z, relic, effect } = e.boss;
  const item = w.stops.find((s) => s.request?.heart === z).request;
  w.objects.push({
    x: e.x, y: e.y, z: e.z || 0, kind: "heart", size: 0.6, art: hearts[z], item,
  });
  const offset = D.map((d) => cell(e) + d).find((n) =>
    !w.walls[n] && w.zone[n] && !w.arch.ramp[n]);
  w.objects.push({
    ...(offset ? center(offset) : { x: e.x, y: e.y }),
    z: e.z || 0,
    kind: "relic",
    size: 0.53,
    art: tokens[z],
    item: {
      name: relic,
      effect,
      equip: "relic",
      ports: [{side:"right",color:z === 1 ? "blue" : "red"}],
      affinity: {requires: {[z === 1 ? "blue" : "red"]:1}, effect:"relic"},
      relic: z,
      w: 1,
      h: 1,
      x: 0,
      y: 0,
      right: true,
      kg: 1,
      hp: 100,
    },
  });
}
function roads(e, goal, patrol) {
  // Cache once per destination, excluding doors where creatures cannot pass.
  if (e.destination !== cell(goal)) {
    e.destination = cell(goal);
    const walls = w.walls.map((v, i) => v || !w.zone[i] || (patrol && !w.arch.spawnClear[i]));
    e.flow = geometry.flood(walls, N, D, w.arch.ramp, e.destination);
  }
  const n = e.flow[cell(e)];
  return n > 0 ? center(n) : null;
}
// Commit to the landing point at takeoff. The player can sidestep the impact.
export function leap(e, goal, dt) {
  if (!e.jump) {
    const distance = Math.hypot(goal.x - e.x, goal.y - e.y);
    const length = Math.min(4.4, Math.max(0, distance - 0.6));
    const duration = Math.max(0.31, length / e.boss.speed);
    e.jump = { age: -0.22, duration,
      vx: (goal.x - e.x) * length / (duration * (distance || 1)),
      vy: (goal.y - e.y) * length / (duration * (distance || 1)) };
    sound(88, 0.22, "sawtooth", 0.08, 155);
  }
  const j = e.jump;
  const before = Math.max(0, j.age);
  j.age += dt;
  const step = Math.min(j.duration, j.age) - before;
  if (step <= 0) return false;
  const f = Math.min(1, j.age / j.duration);
  e.air = 2.8 * f * (1 - f);
  for (let left = step; left > 0; left -= 0.015) {
    const slice = Math.min(left, 0.015);
    move(e, j.vx * slice, j.vy * slice, 0.23);
  }
  if (f < 1) return false;
  e.jump = null;
  e.rest = game.gameTime + 0.19;
  sound(90, 0.24, "triangle", 0.3, 26);
  return true;
}
export function behaviour(e, d, dt, visible) {
  const z = e.boss.z,
    p = game.player,
    t = game.gameTime;
  e.clock += dt;
  if (z === 1) {
    if (d < 20 && e.clock > 1.18) {
      e.clock = 0;
      sound(72, 0.22, "triangle", 0.16, 34);
      sound(97, 0.13, "square", 0.029, 51);
    }
    if (e.active <= 0 && (!visible || d > 10)) {
      if (!e.goal || dist(e, e.goal) < 0.65 || t > e.change) {
        const points = w.arch.courts
          .filter((o) => w.arch.spawnClear[cell(o)] && (!w.arch.arena || w.arch.arena[cell(o)] === e.arenaId) && dist(e, o) > 4);
        e.goal = points.length ? points[Math.floor(e.phase++) % points.length] : null;
        e.change = t + 18;
      }
      const next = e.goal && roads(e, e.goal, true);
      if (next) {
        const a = Math.atan2(next.y - e.y, next.x - e.x);
        move(e, Math.cos(a) * dt * 1.32, Math.sin(a) * dt * 1.32, 0.23);
        return "wait";
      }
    }
    if (visible && d < 10 && d > 3 && e.cd < 0.45 && t > (e.rest || 0)) {
      e.rest = t + 4.4;
      e.charge = t + 1.42;
      e.heading = Math.atan2(p.y - e.y, p.x - e.x);
      sound(85, 0.55, "sawtooth", 0.1, 220);
    }
    if (t < e.charge && d > 1.55) {
      e.attack = 0.2;
      if (e.charge - t < 0.86) move(e, Math.cos(e.heading) * dt * 6, Math.sin(e.heading) * dt * 6, 0.23);
      return "wait";
    }
  }
  if (z === 2 && visible && d < 13 && e.clock > 8) {
    e.clock = 0;
    game.run.shadow = t + 3.2;
    e.cd = 0.72;
    sound(150, 0.8, "sawtooth", 0.1, 40);
  }
}
