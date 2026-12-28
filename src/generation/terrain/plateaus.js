import { N } from "../../features/world/grid.js";
import { FLOOR_RISE } from "../../content/world/constants.js";

// Reserve two eight-cell strips before rooms are placed. Only streets may
// cross these strips; the grade is exactly 4/8 and has no diagonal component.
export const transitions = [48, 104];
export const transitionLength = FLOOR_RISE * 2;

export function roomLevel(room) {
  const x = Math.floor(room.x - room.w / 2);
  const end = x + room.w;
  for (const start of transitions)
    if (x < start + transitionLength && end > start) return -1;
  return transitions.filter(start => x >= start + transitionLength).length;
}

export function buildPlateaus(B, w) {
  const stride = N + 1, len = N * N;
  const vertices = new Float32Array(stride * stride);
  const height = x => transitions.reduce((z, start) =>
    z + FLOOR_RISE * Math.max(0, Math.min(1, (x - start) / transitionLength)), 0);
  for (let y = 0; y <= N; y++)
    for (let x = 0; x <= N; x++) vertices[x + y * stride] = height(x);
  const base = new Float32Array(len);
  B.transition = new Uint8Array(len);
  B.terrainCorners = new Float32Array(len * 4);
  for (let n = 0; n < len; n++) {
    const x = n % N, a = height(x), b = height(x + 1);
    B.terrainCorners.set([a, b, a, b], n * 4);
    base[n] = (a + b) / 2;
    if (!w.walls[n] && a !== b) B.transition[n] = 1;
  }
  B.terrain = base;
  B.terrainVertices = vertices;
  B.roomGraph.levels = B.roomGraph.rooms.map(roomLevel);
  B.roomGraph.rise = FLOOR_RISE;
  return base;
}
