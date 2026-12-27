import { bosses } from "../../content/enemies/bosses.js";
import { species } from "../../content/enemies/enemies.js";
import { cell } from "../world/grid.js";
import { abs, dist, round } from "../../shared/math.js";
import { rand } from "../../shared/random.js";
import { worldState } from "../world/world.js";

/** @param {{zone: Uint8Array, enemies: Array<{x:number,y:number,z?:number,[key:string]:unknown}>}} target */
function addEnemy(o, id, target = worldState, random = rand) {
  let tier = target.zone[cell(o)],
    type = species[id];
  if (!tier || target.enemies.some((e) => dist(e, o) < 1.1 && abs((o.z || 0) - (e.z || 0)) < 0.5))
    return;
  let hp = id === 3 ? 330 : round(type.hp * [0, 1, 1.23, 1.48][tier]);
  target.enemies.push({
    ...o,
    id,
    contentId: type.id,
    hp,
    maxHp: hp,
    tier,
    cd: random() + 0.7,
    active: 0,
    hurt: 0,
    kind: "mob",
    size: type.height * (tier === 3 && id !== 3 ? 1.09 : 1),
    phase: random() * 6,
  });
}

// The layer and active world share this array. Keep the live boss and its quest state.
export function replenishOnEntry(world, from, to) {
  if (!world.zone[from] || world.zone[to] || world.arch.room[to] !== 1) return;
  const { enemies, arch } = world;
  const bosses = enemies.filter((e) => e.boss);
  enemies.length = 0;
  enemies.push(...bosses);
  for (const spawn of arch.population) enemies.push({ ...spawn });
  world.shots.length = 0;
}

export { addEnemy };

export function appoint(w, z, B, candidate) {
  const {
    id: contentId,
    name,
    hp,
    speed,
    period,
    shot,
    damage,
    reach,
    relic,
    effect,
    size,
  } = bosses.entries[z];
  const street = w.enemies.filter((e) => !e.sentry && e.tier === 1);
  const e =
    candidate ||
    street.sort((a, b) => dist(a, B.areas[0].rooms[0]) - dist(b, B.areas[0].rooms[0]))[0] ||
    w.enemies.find((e) => e.id !== 3 && !e.sentry);
  if (!e) return;
  Object.assign(e, {
    id: 0,
    contentId,
    boss: { z, name, speed, period, shot, damage, reach, relic, effect },
    hp,
    maxHp: hp,
    size: size,
    clock: 0,
    beat: null,
  });
  B.lord = e;
}
