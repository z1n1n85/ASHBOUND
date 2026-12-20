import { lords, tokens } from "../art/sovereigns.js";
import { cell, center, D, N } from "../engine/grid.js";
import { geometry } from "../engine/geometry.js";
import { sound } from "../engine/audio.js";
import { move } from "../engine/collision.js";
import { dist } from "../engine/math.js";
import { playState as game } from "../state/play.js";
import { worldState as w } from "../state/world.js";

const profiles = [
  ["УТОПЛЕННЫЙ НАСТОЯТЕЛЬ", 1770, 1.05, 1.6, 0, 29, 1.7, "Печать глубин", "Урон грузу −50%"],
  ["ПОСЛЕДНИЙ ВСАДНИК", 1920, 1.55, 1.9, 0, 25, 1.65, "Стремя", "Бег без усталости"],
  ["СЕРАФИМ ЧЁРНОГО СОЛНЦА", 1650, 1.04, 2.4, 4.2, 17, 12, "Осколок солнца", "Урон оружия +25%"],
];
export function appoint(z, B) {
  const [name, hp, speed, period, shot, damage, reach, relic, effect] = profiles[z];
  const street = w.enemies.filter((e) => !e.sentry && e.tier === 1);
  const e =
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
  w.objects.push({
    x: e.x,
    y: e.y,
    z: e.z || 0,
    kind: "relic",
    size: 0.53,
    art: tokens[z],
    item: {
      name: relic,
      effect,
      equip: "relic",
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
export function distract(o) {
  const e = w.arch.lord;
  if (e?.hp > 0 && e.boss.z === 0) {
    e.bell = o;
    e.until = game.gameTime + 12;
    sound(120, 1.7, "triangle", 0.28, 62);
    return true;
  }
  return false;
}
export function behaviour(e, d, dt, visible) {
  const z = e.boss.z,
    p = game.player,
    t = game.gameTime;
  e.clock += dt;
  if (!z) {
    if (e.until > t) {
      const q = roads(e, e.bell, false);
      if (q) {
        const a = Math.atan2(q.y - e.y, q.x - e.x);
        move(e, Math.cos(a) * dt * 1.7, Math.sin(a) * dt * 1.7, 0.23);
      }
      return "wait";
    }
    if (d < 15 && (t < game.run.noiseUntil || game.sprint || (!game.brace && game.moving && d < 7)))
      e.active = 5;
    if (d > 2 && e.active <= 0) return "blind";
  }
  if (z === 1) {
    if (d < 20 && e.clock > 1.18) {
      e.clock = 0;
      sound(72, 0.22, "triangle", 0.16, 34);
      sound(97, 0.13, "square", 0.029, 51);
    }
    if (e.active <= 0 && (!visible || d > 10)) {
      if (!e.goal || dist(e, e.goal) < 0.65 || t > e.change) {
        const points = w.arch.cables
          .concat(w.arch.courts)
          .filter((o) => w.arch.spawnClear[cell(o)] && dist(e, o) > 4);
        e.goal = points[Math.floor(e.phase++) % points.length];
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
