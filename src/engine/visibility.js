import { visible } from "./collision.js";
import { geometry } from "./geometry.js";
import { N } from "./grid.js";
import { floor } from "./math.js";
import { worldState } from "../state/world.js";

function cast(x, y, dx, dy, limit = 70) {
  return geometry.trace(worldState.walls, N, x, y, dx, dy, limit);
}
function clear(a, b) {
  return !cast(a.x, a.y, b.x - a.x, b.y - a.y, 0.999) && visible(a, b);
}
export { cast, clear };
