import { floor } from "../../shared/math.js";

export const blocks = 19;
const N = 160,
  D = [1, N, -1, -N],
  cell = (o) => floor(o.x) + floor(o.y) * N,
  center = (i) => ({ x: (i % N) + 0.5, y: floor(i / N) + 0.5 });

export { D, N, cell, center };
