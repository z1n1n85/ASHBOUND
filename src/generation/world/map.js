import { blocks, N } from "../../features/world/grid.js";
import { floor } from "../../shared/math.js";

export function sealWalls(walls, high, minimum = 3) {
  for (let i = 0; i < N; i++) {
    for (const n of [i, N * N - 1 - i, i * N, i * N + N - 1]) {
      if (!walls[n]) walls[n] = 2;
    }
  }
  // Rays stop at the first occupied tile, often several cells inside the grid.
  for (let i = 0; i < walls.length; i++) if (walls[i]) high[i] = Math.max(minimum, high[i]);
}

export function makeMap() {
  return {
    walls: new Uint8Array(N * N),
    ground: new Uint8Array(N * N),
    wind: new Int8Array(N * N),
    zone: new Uint8Array(N * N).fill(1),
    enemies: [],
    objects: [],
  };
}
export function streetNodes() {
  return Array.from({ length: blocks ** 2 }, (_, i) => ({
    x: 4.5 + 8 * (i % blocks),
    y: 4.5 + 8 * floor(i / blocks),
  }));
}
