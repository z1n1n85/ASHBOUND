import { N } from "../../features/world/grid.js";
import { FLOOR_RISE } from "../../content/world/constants.js";

export function buildPlateaus(B, w, rect, corridor) {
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
  // Every corner of a main room is fixed, including its doorway edges.
  // Only corners belonging to the connecting passages may change elevation.
  const stride = N + 1, count = stride * stride;
  const fixed = new Int8Array(count).fill(-1), active = new Uint8Array(count);
  const corners = (n) => {
    const v = n % N + Math.floor(n / N) * stride;
    return [v, v + 1, v + stride, v + stride + 1];
  };
  for (let n = 0; n < len; n++) if (!w.walls[n])
    for (const v of corners(n)) active[v] = 1;
  for (let i = 0; i < main.length; i++)
    for (const n of rect(main[i])) for (const v of corners(n)) fixed[v] = levels[i];
  const distances = Array.from({ length: 3 }, (_, l) => {
    const d = new Int32Array(count).fill(-1), queue = [];
    for (let v = 0; v < count; v++) if (fixed[v] === l && active[v]) {
      d[v] = 0; queue.push(v);
    }
    for (const v of queue) for (const step of [1, -1, stride, -stride]) {
      const u = v + step;
      if (u < 0 || u >= count || !active[u] || d[u] >= 0 || Math.abs(u % stride - v % stride) > 1) continue;
      if (fixed[u] >= 0 && fixed[u] !== l) continue;
      d[u] = d[v] + 1; queue.push(u);
    }
    return d;
  });
  const vertices = new Float32Array(count), base = new Float32Array(len);
  for (let v = 0; v < count; v++) {
    if (fixed[v] >= 0) { vertices[v] = fixed[v] * FLOOR_RISE; continue; }
    const near = [0, 1, 2].filter(l => distances[l][v] >= 0).sort((a,b) => distances[a][v] - distances[b][v]);
    if (!near.length) continue;
    const a = near[0], b = near[1];
    vertices[v] = (b === undefined ? a : (a * distances[b][v] + b * distances[a][v]) / (distances[a][v] + distances[b][v])) * FLOOR_RISE;
  }
  B.transition = new Uint8Array(len);
  B.terrainCorners = new Float32Array(len * 4);
  for (let n = 0; n < len; n++) {
    let [a,b,c,d] = corners(n).map(v => vertices[v]);
    const slope = Math.max(Math.hypot(b-a,d-b), Math.hypot(d-c,c-a));
    if (!corridor.has(n) || slope > 0.500001) {
      a = b = c = d = Math.round((a+d)/2 / FLOOR_RISE) * FLOOR_RISE;
    }
    B.terrainCorners.set([a,b,c,d], n*4);
    base[n] = (a+d)/2;
    if (!w.walls[n] && (a !== b || a !== c || a !== d)) B.transition[n] = 1;
  }
  B.terrain = base;
  B.terrainVertices = vertices;
  B.roomGraph.levels = levels;
  B.roomGraph.rise = FLOOR_RISE;
  return base;
}
