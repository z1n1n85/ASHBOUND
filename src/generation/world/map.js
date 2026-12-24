import { blocks, D, N, cell, center } from "../../features/world/grid.js";
import { abs, dist, floor, min } from "../../shared/math.js";
import { pick, rand, ri } from "../../shared/random.js";
import { pathTo, shuffle } from "../../features/navigation/routes.js";
import { worldState } from "../../features/world/world.js";

export function sealWalls(walls, high) {
  for (let i = 0; i < N; i++) {
    for (const n of [i, N * N - 1 - i, i * N, i * N + N - 1]) {
      if (!walls[n]) walls[n] = 2;
    }
  }
  // Rays stop at the first occupied tile, often several cells inside the grid.
  for (let i = 0; i < walls.length; i++)
    if (walls[i]) high[i] = Math.max(3, high[i]);
}

function makeMap() {
  worldState.arch = null;
  worldState.walls = new Uint8Array(N * N).fill(2);
  worldState.ground = new Uint8Array(N * N);
  let nodes = [],
    links = [],
    edges = [],
    used = new Set([0]);
  function carve(x, y, w, h, g = 0) {
    for (let j = y; j < y + h; j++)
      for (let i = x; i < x + w; i++) {
        worldState.walls[i + j * N] = 0;
        worldState.ground[i + j * N] = g;
      }
  }
  for (let j = 0; j < blocks; j++)
    for (let i = 0; i < blocks; i++) {
      let x = 4 + i * 8,
        y = 4 + j * 8,
        a = 1 + ri(3),
        b = 1 + ri(3),
        u = j * blocks + i;
      carve(x - a, y - b, a * 2 + 1, b * 2 + 1, ri(2));
      nodes.push(center(x + y * N));
      if (a === 3 && b === 3)
        for (let h of [-2, 2]) for (let k of [-2, 2]) worldState.walls[x + h + (y + k) * N] = 4;
      if (i) edges.push([u - 1, u]);
      if (j) edges.push([u - blocks, u]);
    }
  shuffle(edges);
  while (used.size < nodes.length) {
    let i = edges.findIndex(([u, v]) => used.has(u) !== used.has(v)),
      e = edges.splice(i, 1)[0];
    links.push(e);
    used.add(e[0]);
    used.add(e[1]);
  }
  links.push(...edges.slice(0, Math.round(nodes.length * 0.22)));
  for (let [a, b] of links) {
    let x = floor(nodes[a].x),
      y = floor(nodes[a].y),
      r = ri(2) + 2;
    if (a + 1 === b) carve(x, y - 1, 9, r);
    else carve(x - 1, y, r, 9);
  }
  for (let i = N + 1; i < N * (N - 1); i++)
    if (worldState.walls[i] && worldState.walls[i] !== 4) {
      let x = i % N,
        y = floor(i / N);
      worldState.walls[i] =
        x % 8 === 0 || y % 8 === 0 ? pick([4, 5, 9, 2]) : pick([2, 2, 3, 3, 5, 7, 8, 9]);
    }
  worldState.wind = new Int8Array(N * N);
  worldState.zone = new Uint8Array(N * N).fill(1);
  worldState.enemies = [];
  worldState.objects = [];
  return nodes;
}

// Each district merges a rectangle of coarse cells. Keep all external street connections.
function districts(nodes, sites, roads) {
  const busy = new Set(sites.map(cell)),
    road = new Set(roads.flatMap(([a, b]) => pathTo(a, b)));
  let areas = [];
  for (let tier of [3, 2, 2]) {
    let candidates = [],
      preferred = pick([4, 6, 6, 9]);
    for (let [w, h] of [
      [3, 3],
      [2, 3],
      [3, 2],
      [2, 2],
    ])
      for (let y = 0; y <= blocks - h; y++)
        for (let x = 0; x <= blocks - w; x++) {
          let rooms = [];
          for (let j = 0; j < h; j++)
            for (let i = 0; i < w; i++) rooms.push(nodes[x + i + blocks * (y + j)]);
          if (rooms.some((o) => busy.has(cell(o)))) continue;
          // At least one external wall must be long enough for a ramp without sealing an exit.
          if (
            !rooms.some((o) =>
              D.some(
                (d) =>
                  worldState.walls[cell(o) + 4 * d] && !rooms.some((q) => cell(q) === cell(o) + 8 * d),
              ),
            )
          )
            continue;
          let free = 0,
            traffic = 0;
          for (let o of rooms) {
            if (road.has(cell(o))) traffic++;
            if (sites.every((q) => q === worldState.cliff || dist(q, o) > 15)) free++;
          }
          const touchesEdge = x === 0 || y === 0 || x + w === blocks || y + h === blocks;
          let score =
            (touchesEdge ? -50 : 0) +
            free * 1.6 +
            min(traffic, 3) * 3 +
            (w * h === preferred ? 10 : 0) +
            rand() * 8;
          candidates.push({
            tier,
            x: 1 + x * 8,
            y: 1 + y * 8,
            w: w * 8 - 1,
            h: h * 8 - 1,
            rooms,
            score,
          });
        }
    // The remaining streets must still form a connected network without any hostile district.
    let a = candidates
      .sort((u, v) => v.score - u.score)
      .find((candidate) => {
        const free = new Set(
          nodes.filter((o) => worldState.zone[cell(o)] === 1 && !candidate.rooms.includes(o)).map(cell),
        );
        const seen = new Set([cell(sites[0])]);
        for (const n of seen) for (const d of D) if (free.has(n + 8 * d)) seen.add(n + 8 * d);
        return seen.size === free.size;
      });
    if (!a) throw Error("district placement");
    areas.push(a);
    for (let o of a.rooms) busy.add(cell(o));
    for (let y = a.y; y < a.y + a.h; y++)
      for (let x = a.x; x < a.x + a.w; x++) {
        let n = x + y * N;
        worldState.walls[n] = 0;
        worldState.zone[n] = tier;
        worldState.ground[n] = tier === 3 ? 1 : 0;
        if ((x % 8 === 0 && y % 8 === 0) || (x % 8 === 0 && y % 8 === 1 && rand() < 0.52)) {
          worldState.walls[n] = tier === 3 ? 7 : 4;
        }
      }
    for (let o of a.rooms) {
      let i = cell(o),
        d = pick(D),
        k = pick([-1, 1]) * (abs(d) === 1 ? N : 1);
      for (let j = 1, end = 2 + ri(2); j <= end; j++)
        worldState.walls[i + d * 2 + k * j] = tier === 3 ? 8 : 5;
    }
  }
  // Wind occupies exposed strips rather than entire buildings.
  for (let o of shuffle(nodes.filter((o) => !busy.has(cell(o)))).slice(0, 14)) {
    let sign = ri(2) ? 1 : -1;
    for (let i = -3; i <= 3; i++)
      for (let j = -2; j <= 2; j++) {
        let n = cell(o) + i + j * N;
        if (!worldState.walls[n]) worldState.wind[n] = sign;
      }
  }
  return areas;
}

export { districts, makeMap };
