import { N, D, cell, center } from "../engine/grid.js";
import { worldState as w } from "../state/world.js";
import { art, black, bone, steel, dust } from "../art/drawing.js";
const cable = art(36, 76, (b, p, k, m) => {
  m(() => {
    p([1, 76, 6, 68, 11, 67, 13, 28, 18, 14, 18, 76], black);
    k(7, 61, 11, 11, steel);
    k(12, 27, 6, 38, dust);
    p([17, 4, 3, 14, 4, 24, 10, 31, 18, 26], black);
    p([17, 7, 5, 15, 7, 24, 12, 25, 9, 16], bone);
    b(15, 35, 2, 18, "#70c6cb");
  });
  k(12, 14, 12, 11, steel);
  b(15, 16, 6, 5, "#85e3eb");
  b(17, 0, 2, 14, bone);
});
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
    for (const s of B.cables ? [...sites, ...B.cables] : sites) {
      for (let u = cell(s); back.has(u); u = back.get(u)) {
        const d = (back.get(u) - u) / 8,
          k = Math.abs(d) === 1 ? N : 1;
        for (let j = 0; j <= 8; j++) {
          const n = u + j * d;
          w.walls[n] = w.walls[n + k] = 0;
          if (quiet && w.zone[n] === 1) {
            trail[n] = 1;
            w.wind[n] = 0;
          }
        }
      }
    }
  }
  network(pivot, false);
  network(cell(sites[0]), true);
  // Winches straddle the dark district. Keep landings out of bunkers and off ramps.
  const points = nodes.filter((o) => w.zone[cell(o)] === 1 && !sites.some((q) => cell(o) === cell(q)));
  let best = -Infinity,
    ends = [];
  const target = { x: dark.x + dark.w / 2, y: dark.y + dark.h / 2 };
  for (const a of points)
    for (const b of points) {
      const len = Math.hypot(a.x - b.x, a.y - b.y);
      if (len < 16) continue;
      const miss = Math.hypot((a.x + b.x) / 2 - target.x, (a.y + b.y) / 2 - target.y);
      const score = 6 * (trail[cell(a)] + trail[cell(b)]) - miss - Math.abs(len - 32) * 0.45;
      if (score > best) {
        best = score;
        ends = [a, b];
      }
    }
  B.cables = ends.map((o, i) => ({
    ...o,
    kind: "cable",
    size: 1.55,
    art: cable,
    end: center(cell(ends[1 - i])),
  }));
  network(cell(sites[0]), true);
  w.objects.push(...B.cables);
}
