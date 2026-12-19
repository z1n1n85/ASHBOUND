import { species } from "../data/enemies.js";
import { cell } from "../engine/grid.js";
import { abs, dist, round } from "../engine/math.js";
import { rand } from "../engine/random.js";
import { worldState } from "../state/world.js";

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

export { addEnemy };
