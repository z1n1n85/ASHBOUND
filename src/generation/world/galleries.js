import { N, center } from "../../features/world/grid.js";

// Two opposing approaches to a balcony, with a walkable undercroft.
// Work in local grid coordinates so ramps, map tiles and visible spans agree.
export function gallery(B, world, area, pattern, transpose) {
  const U = transpose ? N : 1, V = transpose ? 1 : N;
  const w = transpose ? area.h : area.w, h = transpose ? area.w : area.h;
  const at = (x, y) => area.x + area.y * N + x * U + y * V;
  function clear(x, y) {
    const n = at(x, y);
    world.walls[n] = world.wind[n] = 0;
    return n;
  }
  function slab(x, y, width, depth) {
    for (let i = x; i < x + width; i++)
      for (let j = y; j < y + depth; j++) B.deck[clear(i, j)] = 1;
    const n = at(x, y);
    B.slabs.push({
      x: n % N, y: Math.floor(n / N),
      w: transpose ? depth : width, h: transpose ? width : depth,
    });
  }
  // Ring around a pit, split nave with a central bridge, or deep rear mezzanine.
  slab(1, 1, w - 2, 3);
  const end = pattern === 2 ? h - 6 : h - 4;
  for (const x of [1, w - 3]) slab(x, 4, 2, end - 4);
  slab(1, end, w - 2, h - 1 - end);
  if (pattern === 1) slab(Math.floor(w / 2) - 1, 4, 3, end - 4);
  for (const side of [1, -1]) {
    const x = side === 1 ? 6 : w - 7;
    const u = side * U;
    const ramp = {
      ...center(at(x, 5)), U: u, V, gallery: true,
      ux: u % N, uy: Math.trunc(u / N), vx: V % N, vy: Math.trunc(V / N),
    };
    B.halls.push(ramp);
    for (const lane of [x - side * 3, x - side * 2]) {
      for (let y = 4; y <= 7; y++) B.ramp[clear(lane, y)] = ramp;
      clear(lane, 8);
    }
    // Tall buttresses shelter the ramp exits from fire across the atrium.
    for (const y of [2, h - 3]) {
      const n = at(side === 1 ? 0 : w - 1, y);
      world.walls[n] = area.tier === 3 ? 7 : 4;
      B.high[n] = 2.85;
    }
  }
  for (let x = 0; x < w; x++)
    for (let y = 0; y < h; y++) {
      const n = at(x, y);
      if (world.walls[n]) B.high[n] = 2.85;
    }
}
