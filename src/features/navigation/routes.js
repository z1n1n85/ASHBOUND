import { geometry } from "../../engine/physics/geometry.js";
import { D, N, cell } from "../world/grid.js";
import { ri } from "../../shared/random.js";
import { worldState } from "../world/world.js";

function shuffle(a) {
  for (let j = a.length - 1; j > 0; j--) {
    let k = ri(j + 1);
    [a[k], a[j]] = [a[j], a[k]];
  }
  return a;
}
function field(start, stop = -1) {
  return geometry.flood(worldState.walls, N, D, worldState.arch?.obstacles ?? worldState.arch?.ramp, start, stop);
}
function pathTo(o, q) {
  let u = cell(o),
    a = [],
    back = field(cell(q), u);
  if (!back[u]) return [];
  while (u > 0) {
    a.push(u);
    u = back[u];
  }
  return a;
}

export { field, pathTo, shuffle };
