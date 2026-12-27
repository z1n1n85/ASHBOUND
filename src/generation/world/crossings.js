import { geometry } from "../../engine/physics/geometry.js";
import { N, D, cell } from "../../features/world/grid.js";
import { worldState as w } from "../../features/world/world.js";

export function connectRoads(B, nodes, sites) {
  const cells = new Set(nodes.map(cell)),
    dark = B.areas[0],
    pivot = cell(dark.rooms[Math.floor(dark.rooms.length / 2)]);
  const trail = (B.trail = new Uint8Array(N * N));
  // Cheap to reuse streets. A detour favours open country even if it costs several rooms.
  function network(root, quiet) {
    const cost = new Map([[root, 0]]),
      back = new Map(),
      todo = new Set(cells);
    while (todo.size) {
      let u,
        low = Infinity;
      for (const i of todo)
        if (cost.get(i) < low) {
          low = cost.get(i);
          u = i;
        }
      if (u === undefined) break;
      todo.delete(u);
      for (const d of D) {
        const v = u + 8 * d;
        if (!todo.has(v)) continue;
        const price = low + 1 + (w.walls[u + 4 * d] ? 0.4 : 0) + (quiet && w.zone[v] > 1 ? 200 : 0);
        if (price < (cost.get(v) ?? Infinity)) {
          cost.set(v, price);
          back.set(v, u);
        }
      }
    }
    for (const s of sites) {
      for (let u = cell(s); back.has(u); u = back.get(u)) {
        const d = (back.get(u) - u) / 8,
          k = Math.abs(d) === 1 ? N : 1;
        for (let j = 0; j <= 8; j++) {
          const n = u + j * d;
          w.walls[n] = w.walls[n + k] = 0;
          if (quiet && w.zone[n] === 1) {
            if(w.ground)w.ground[n]=w.ground[n+k]=w.ground[n-k]=0;
            w.walls[n-k]=w.wind[n-k]=w.wind[n+k]=0;
            trail[n] = 1;
            w.wind[n] = 0;
          }
        }
      }
    }
  }
  network(pivot, false);
  network(cell(sites[0]), true);
}
// Keep the low-risk bypass clear of gusts and initial enemy spawns.
export function markTrail(B) {
  const walls = w.walls.map((wall, i) => wall || w.zone[i] > 1);
  const back = geometry.flood(walls, N, D, B.ramp, cell(B.sites[0]));
  B.trail.fill(0);
  for (const o of B.sites) {
    for (let n = cell(o); n > 0; n = back[n]) {
      B.trail[n] = 1;
      w.wind[n] = 0;
    }
  }
}
