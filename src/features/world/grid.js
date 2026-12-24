import { floor } from "../../shared/math.js";

export const blocks = 11;
const N = blocks * 8 + 1,
  D = [1, N, -1, -N],
  cell = (o) => floor(o.x) + floor(o.y) * N,
  center = (i) => ({ x: (i % N) + 0.5, y: floor(i / N) + 0.5 });

export { D, N, cell, center };
