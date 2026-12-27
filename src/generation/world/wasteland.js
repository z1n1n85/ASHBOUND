import { N, D, cell, center } from "../../features/world/grid.js";
import { dist } from "../../shared/math.js";
import { sealWalls } from "./map.js";
import { buildPlateaus } from "../terrain/plateaus.js";
import { shuffle as permute } from "../../shared/random.js";
import { city } from "../../content/world/city.js";
import { monuments } from "../../content/props/monuments.js";

export function buildWasteland(w, layout, nodes, sites, rand, { addEnemy, appoint, supply, ammoType }) {
  const shuffle = (a) => permute(a, rand),
    pick = (a) => a[Math.floor(rand() * a.length)];
  const len = N * N,
    B = {
      sites,
      nodes,
      room: new Uint8Array(len),
      shutter: Array(len),
      doors: [],
      high: new Float32Array(len),
      deck: new Uint8Array(len),
      ramp: Array(len),
      rooms: [],
      posts: [],
      halls: [],
      slabs: [],
      obstacles: Array(len),
      exposed: new Uint8Array(len),
      spawnClear: new Uint8Array(len),
      courts: [],
      areas: [],
      landmarks: [],
      arena: new Uint8Array(len),
      terrain: null,
      landscape: new Uint8Array(len),
    };
  const { main, valid, edges, shelters, arenas, deserts } = layout;
  w.walls.fill(7);
  w.zone.fill(0);
  const open = (n) => {
    w.walls[n] = 0;
    w.zone[n] = 1;
  };
  const rect = (r) => {
    const a = [];
    for (let y = Math.floor(r.y - r.h / 2); y < Math.floor(r.y - r.h / 2) + r.h; y++)
      for (let x = Math.floor(r.x - r.w / 2); x < Math.floor(r.x - r.w / 2) + r.w; x++)
        a.push(x + y * N);
    return a;
  };
  const corridor = new Set();
  for (const { u, v } of edges) {
    let x = Math.floor(main[u].x),
      y = Math.floor(main[u].y),
      tx = Math.floor(main[v].x),
      ty = Math.floor(main[v].y);
    const paint = () => {
      for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) corridor.add(x + i + (y + j) * N);
    };
    const stepX = () => {
        while (x !== tx) {
          paint();
          x += Math.sign(tx - x);
        }
      },
      stepY = () => {
        while (y !== ty) {
          paint();
          y += Math.sign(ty - y);
        }
      };
    if (rand() < 0.5) {
      stepX();
      stepY();
    } else {
      stepY();
      stepX();
    }
    paint();
  }
  for (const n of corridor) {
    open(n);
    B.landscape[n] = 2;
  }
  for (const r of valid)
    if (main.includes(r) || rect(r).some((n) => corridor.has(n))) {
      const i = main.indexOf(r),
        type = i >= 0 && deserts.has(i) ? 1 : 2;
      for (const n of rect(r)) {
        open(n);
        B.landscape[n] = type;
      }
    }
  B.roomGraph = { rooms: main, edges, shelters, arenas, deserts: [...deserts] };
  const gates = arenas.map((i) => main[i]),
    masks = gates.map((r, k) => {
      const x0 = Math.floor(r.x - r.w / 2),
        y0 = Math.floor(r.y - r.h / 2),
        cw = Math.max(3, Math.floor(r.w * 0.3)),
        ch = Math.max(3, Math.floor(r.h * 0.3));
      const tiles = rect(r).filter((n) => {
        const x = (n % N) - x0,
          y = Math.floor(n / N) - y0;
        const notch = (x < cw && y < ch) || (x >= r.w - cw && y >= r.h - ch);
        if (notch && !corridor.has(n)) {
          w.walls[n] = 7;
          w.zone[n] = 0;
          B.landscape[n] = 0;
          return false;
        }
        return true;
      });
      for (const n of tiles) {
        B.arena[n] = k + 1;
        open(n);
      }
      return tiles;
    });
  const base = buildPlateaus(B, w, rect);
  const ends = [...deserts].slice(0, 5).map((i) => main[i]);
  for (let n = 0; n < len; n++) {
    w.ground[n] = B.landscape[n] === 2 ? 1 : 0;
    if (w.walls[n]) B.high[n] = 1;
  }
  for (const [id, s] of sites.entries()) {
    const m = cell(s),
      room = { ...s, id, type: 1, doors: [] };
    s.z = base[m];
    B.rooms.push(room);
    for (let y = -3; y <= 3; y++)
      for (let x = -3; x <= 3; x++) {
        const n = m + x + y * N,
          edge = Math.max(Math.abs(x), Math.abs(y)) === 3;
        w.walls[n] = edge ? 10 : 0;
        w.zone[n] = 0;
        B.room[n] = 1;
        w.ground[n] = 11;
      }
    const d = 1,
      n = m + 3 * d,
      door = { ...center(n), n, d, open: 0, want: false, type: 1 };
    w.walls[n] = 0;
    B.shutter[n] = door;
    B.doors.push(door);
    room.doors.push(door);
  }
  for (let k = 0; k < gates.length; k++) {
    const radius = 9,
      o = gates[k],
      tier = city.arenas[k];
    B.areas.push({ tier, rooms: [o], x: o.x - radius, y: o.y - radius, w: 19, h: 19 });
    B.courts.push(o);
    const tiles = masks[k],
      spots = tiles.slice();
    for (const n of tiles) {
      w.zone[n] = tier;
      w.ground[n] = tier === 3 ? 1 : 0;
      B.spawnClear[n] = 1;
    }
    // Perimeter galleries and a central cross, with two opposed ramp entrances.
    const m = cell(o),
      tileSet = new Set(tiles),
      deck = new Set(),
      ramps = new Set();
    for (const n of tiles) {
      const x = (n % N) - (m % N),
        y = Math.floor(n / N) - Math.floor(m / N);
      if ((x >= -1 && x <= 0) || (y >= -1 && y <= 0) || D.some((d) => !tileSet.has(n + d))) deck.add(n);
    }
    for (const side of [-1, 1]) {
      const v = side * N,
        ramp = {
          ...center(m + side * 3 * N),
          U: 1,
          V: v,
          ux: 1,
          uy: 0,
          vx: 0,
          vy: side,
          gallery: true,
          custom: true,
        };
      const cells = [];
      for (let j = 2; j <= 5; j++) for (let i = -1; i <= 0; i++) cells.push(m + i + j * v);
      if (!cells.every((n) => tileSet.has(n))) throw Error("Ramp outside arena");
      for (const n of cells) {
        B.ramp[n] = ramp;
        ramps.add(n);
        deck.delete(n);
      }
      B.halls.push(ramp);
      // Low landing must remain on the ground; high landing joins central cross.
      for (let i = -1; i <= 0; i++) deck.delete(m + i + 6 * v);
    }
    // Widen the perimeter inward only where needed to keep at least one third covered.
    if (deck.size < Math.ceil(tiles.length / 3))
      for (const n of tiles) {
        if (deck.size >= Math.ceil(tiles.length / 3)) break;
        if (
          !ramps.has(n) &&
          ![-1, 1].some((side) => [m + side * 6 * N, m - 1 + side * 6 * N].includes(n)) &&
          D.some((d) => deck.has(n + d))
        )
          deck.add(n);
      }
    for (const n of deck) {
      B.deck[n] = 1;
      B.slabs.push({ x: n % N, y: Math.floor(n / N), w: 1, h: 1 });
    }
    const candidates = shuffle(spots.filter((n) => !B.ramp[n]));
    for (const n of candidates) {
      if (w.enemies.filter((e) => B.arena[cell(e)] === k + 1).length >= city.arenaPopulation[tier])
        break;
      const q = center(n);
      if (w.enemies.every((e) => dist(e, q) > 3.2)) {
        addEnemy(q, pick(city.population));
        const e = w.enemies.at(-1);
        if (e && cell(e) === n) e.z = base[n];
      }
    }
    for (const e of w.enemies) if (B.arena[cell(e)] === k + 1) e.arenaId = k + 1;
    if (tier === 3)
      appoint(
        k - 1,
        B,
        w.enemies.find((e) => B.arena[cell(e)] === k + 1),
      );
    for (let j = 0; j < 4; j++) {
      const n = candidates[j];
      if (n !== undefined) {
        supply(center(n), j < 2 ? 0 : j - 1);
        if (j < 2) ammoType(w.objects.at(-1), j + k);
      }
    }
  }
  for (const [kind, o] of ends.entries()) {
    B.landmarks.push({ ...o, height: 3, kind });
    B.pointsOfInterest ??= [];
    B.pointsOfInterest.push({ ...o, id: kind % monuments.entries.length });
  }
  const phaseX = Math.floor(rand() * 11),
    phaseY = Math.floor(rand() * 11);
  // Assign facade materials in coherent runs rather than one atlas tile
  // across the entire city. Preserve shelter walls and monument materials.
  for (let n = 0; n < len; n++)
    if (w.walls[n]) {
      const x = n % N,
        y = Math.floor(n / N);
      if (w.walls[n] === 7 && B.high[n] <= 3) {
        const band = Math.floor(x / 5) * 17 + Math.floor(y / 5) * 31 + phaseX * 7 + phaseY;
        w.walls[n] = [2, 3, 4, 5, 6, 7, 8, 9][band % 8];
      }
      if (B.room[n]) B.high[n] = 3;
      if (D.some((d) => B.ramp[n + d] || B.deck[n + d] || Math.abs(B.terrain?.[n + d] || 0) > 0.01))
        B.high[n] = Math.max(3, B.high[n]);
    }
  // Small street packs, outside arenas and away from shelter doors.
  const street = shuffle(
    nodes.filter(
      (q) =>
        !w.walls[cell(q)] &&
        w.zone[cell(q)] === 1 &&
        sites.every((s) => dist(s, q) > city.clearance + 2),
    ),
  );
  const packs = [];
  for (const q of street) {
    if (packs.length >= city.streetPacks) break;
    if (packs.some((p) => dist(p, q) < 9)) continue;
    const spots = shuffle(
      Array.from({ length: 25 }, (_, i) => cell(q) + ((i % 5) - 2) + (Math.floor(i / 5) - 2) * N).filter(
        (n) =>
          !w.walls[n] && w.zone[n] === 1 && sites.every((s) => dist(s, center(n)) >= city.clearance),
      ),
    );
    let count = 0;
    for (const n of spots) {
      if (count >= 2 + Math.floor(rand() * 2)) break;
      const before = w.enemies.length;
      addEnemy(center(n), pick(city.population));
      if (w.enemies.length > before) {
        B.spawnClear[n] = 1;
        count++;
      }
    }
    if (count) packs.push(q);
  }
  sealWalls(w.walls, B.high, 1);
  for (const e of [...w.enemies, ...w.objects]) e.z = base[cell(e)] || 0;
  B.population = w.enemies.filter((e) => !e.boss).map((e) => ({ ...e }));
  return B;
}
