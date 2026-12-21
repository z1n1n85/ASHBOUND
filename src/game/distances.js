import { cell, N, D } from "../engine/grid.js";

// Walking routes include both transitions. Optional cable shortcuts require gear.
export function measureRoutes({ layers, stops, lift, cliff }) {
  const size = N * N;
  const index = (s) => s.level * size + cell(s);
  const links = new Map();
  for (const [site, z] of [[lift, 0], [cliff, 2]]) {
    const n = cell(site);
    links.set(n + size, n + z * size);
    links.set(n + z * size, n + size);
  }
  const queue = new Int32Array(3 * size);
  const distance = new Int32Array(3 * size);
  for (const from of stops) {
    distance.fill(-1);
    let tail = 1;
    queue[0] = index(from);
    distance[queue[0]] = 0;
    for (let head = 0; head < tail; head++) {
      const n = queue[head], i = n % size;
      const { walls, arch } = layers[Math.floor(n / size)];
      for (const d of D) {
        if (walls[i + d] || arch.ramp[i + d] || distance[n + d] !== -1) continue;
        distance[n + d] = distance[n] + 1;
        queue[tail++] = n + d;
      }
      const other = links.get(n);
      if (other !== undefined && distance[other] === -1) {
        distance[other] = distance[n] + 1;
        queue[tail++] = other;
      }
    }
    const reachable = stops.filter(s => distance[index(s)] > 0);
    const nearest = Math.min(...reachable.map(s => distance[index(s)]));
    from.routes = reachable.filter(s => distance[index(s)] > nearest).map(s => s.id);
  }
}
