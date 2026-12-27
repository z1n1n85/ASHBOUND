import { D, N } from "../../features/world/grid.js";
import { RISE } from "../../content/world/constants.js";

export function buildPlateaus(B, w, rect) {
  const { rooms: main, shelters, edges } = B.roomGraph,
    len = N * N;
  // Three base elevations on one continuous map, assigned after the planar graph.
  const graphDepth = main.map(() => -1),
    q = [shelters[0]];
  graphDepth[q[0]] = 0;
  for (const u of q)
    for (const e of edges) {
      const v = e.u === u ? e.v : e.v === u ? e.u : -1;
      if (v >= 0 && graphDepth[v] < 0) {
        graphDepth[v] = graphDepth[u] + 1;
        q.push(v);
      }
    }
  const maxDepth = Math.max(...graphDepth),
    levels = graphDepth.map((d) => Math.min(2, Math.floor((3 * d) / (maxDepth + 1))));
  const owner = new Int16Array(len).fill(-1),
    base = new Float32Array(len),
    fixed = new Uint8Array(len);
  for (let i = 0; i < main.length; i++)
    for (const n of rect(main[i]))
      if (!w.walls[n]) {
        owner[n] = i;
        fixed[n] = 1;
        base[n] = levels[i] * RISE;
      }
  // Interpolate between room plateaus using distance to each level, including walls for facade bases.
  const distances = Array.from({ length: 3 }, (_, l) => {
    const d = new Int16Array(len).fill(32767),
      queue = [];
    for (let n = 0; n < len; n++)
      if (fixed[n] && levels[owner[n]] === l) {
        d[n] = 0;
        queue.push(n);
      }
    for (const n of queue)
      for (const step of D) {
        const v = n + step;
        if (v >= 0 && v < len && Math.abs((v % N) - (n % N)) <= 1 && d[v] > d[n] + 1) {
          d[v] = d[n] + 1;
          queue.push(v);
        }
      }
    return d;
  });
  for (let n = 0; n < len; n++)
    if (!fixed[n]) {
      let sum = 0,
        weight = 0;
      for (let l = 0; l < 3; l++) {
        const f = 1 / Math.max(1, distances[l][n]) ** 3;
        sum += l * RISE * f;
        weight += f;
      }
      base[n] = sum / weight;
    }
  B.terrain = base;
  B.roomGraph.levels = levels;
  B.roomGraph.rise = RISE;
  B.transition = new Uint8Array(len);
  for (let n = 0; n < len; n++)
    if (!w.walls[n] && !fixed[n] && Math.abs(base[n] / RISE - Math.round(base[n] / RISE)) > 0.04)
      B.transition[n] = 1;
  return base;
}
