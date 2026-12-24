import { species } from "../../content/enemies/enemies.js";
import { cell } from "../world/grid.js";
import { abs, dist, round } from "../../shared/math.js";
import { rand } from "../../shared/random.js";
import { worldState } from "../world/world.js";

function addEnemy(o, id) {
  let tier = worldState.zone[cell(o)],
    type = species[id];
  if (!tier || worldState.enemies.some((e) => dist(e, o) < 1.1 && abs((o.z || 0) - (e.z || 0)) < 0.5))
    return;
  let hp = id === 3 ? 330 : round(type.hp * [0, 1, 1.23, 1.48][tier]);
  worldState.enemies.push({
    ...o,
    id,
    hp,
    maxHp: hp,
    tier,
    cd: rand() + 0.7,
    active: 0,
    hurt: 0,
    kind: "mob",
    size: type.height * (tier === 3 && id !== 3 ? 1.09 : 1),
    phase: rand() * 6,
  });
}

// The layer and active world share this array. Keep the live boss and its quest state.
export function replenishOnEntry(world, from, to) {
  if (!world.zone[from] || world.zone[to] || world.arch.room[to] !== 1) return;
  const { enemies, arch } = world;
  const boss = enemies.find(e => e.boss);
  enemies.length = 0;
  if (boss) enemies.push(boss);
  for (const spawn of arch.population) enemies.push({ ...spawn });
  world.shots.length = 0;
}

export { addEnemy };
