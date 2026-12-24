import { arteries, exposeGalleries } from "./arteries.js";
import { placeMachinery } from "../../features/interaction/machinery.js";
import { junctions } from "./junctions.js";
import { gallery } from "./galleries.js";
import { appoint } from "../../features/enemies/sovereigns.js";
import { courts } from "./courts.js";
import { connectRoads, markTrail } from "./crossings.js";
import { blooms } from "../artwork/objects.js";
import { enemyPools } from "../../content/enemies/enemies.js";
import { D, N, cell, center } from "../../features/world/grid.js";
import { abs, dist, max } from "../../shared/math.js";
import { pick, rand } from "../../shared/random.js";
import { addEnemy } from "../../features/enemies/bestiary.js";
import { districts, sealWalls } from "./map.js";
import { shuffle } from "../../features/navigation/routes.js";
import { ammoType, supply } from "../../features/combat/weapons.js";
import { worldState } from "../../features/world/world.js";

import { RISE } from "../../content/world/constants.js";

function buildArchitecture(z, nodes, sites, roads) {
  const len = N * N,
    B = {
      room: new Uint8Array(len),
      shutter: Array(len),
      doors: [],
      high: new Float32Array(len),
      deck: new Uint8Array(len),
      ramp: Array(len),
      rooms: [],
      halls: [],
      slabs: [],
      slab: null,
    };
  B.sites = sites;
  B.areas = districts(nodes, sites, roads);
  connectRoads(B, nodes, sites);
  arteries(B,worldState);
  const reserved = [...sites];
  let safe = shuffle(
    nodes.filter(
      (o) =>
        worldState.zone[cell(o)] === 1 &&
        sites.every((s) => dist(s, o) > 16),
    ),
  ).slice(0, z === 1 ? 0 : 1);
  function room(o, type) {
    let m = cell(o),
      data = { x: o.x, y: o.y, type, mapId: o.mapId, doors: [] };
    B.rooms.push(data);
    for (let j = -3; j <= 3; j++)
      for (let i = -3; i <= 3; i++) {
        let n = m + i + j * N,
          outer = max(abs(i), abs(j)) === 3;
        worldState.walls[n] = outer ? (type === 2 ? 13 : 10) : 0;
        worldState.zone[n] = outer ? 1 : 0;
        worldState.wind[n] = 0;
        B.room[n] = type;
        worldState.ground[n] = type === 2 ? 15 : 11;
      }
    for (let d of D) {
      let edge = m + 4 * d;
      if (worldState.walls[edge]) continue;
      let n = m + 3 * d,
        a = { ...center(n), n, d, open: 0, want: false, type };
      B.doors.push(a);
      B.shutter[n] = a;
      data.doors.push(a);
      worldState.zone[n] = 0;
      worldState.walls[n] = 0;
    }
  }
  for (let o of sites) if (o !== worldState.cliff) room(o, o === worldState.lift ? 2 : 1);
  for (let o of safe) room(o, 1);
  if (sites.includes(worldState.cliff)) {
    let m = cell(worldState.cliff);
    for (let y = -3; y <= 3; y++)
      for (let x = -3; x <= 3; x++) {
        let n = m + x + y * N;
        worldState.walls[n] = 0;
        worldState.wind[n] = 0;
        worldState.zone[n] = 0;
      }
    for (let i = -2; i <= 2; i++) {
      let n = m + 2 + i * N;
      worldState.walls[n] = 16;
      B.high[n] = 5.8;
    }
    B.slab = { x: worldState.cliff.x + 1.5, y: worldState.cliff.y };
  }
  const patterns = shuffle([0, 1, 2]);
  B.areas.forEach((area, i) => gallery(B, worldState, area, patterns[i], rand() < 0.5));
  const hasSide = (o) => D.some((d) => worldState.walls[cell(o) + 4 * d]);
  const candidates = shuffle(
      nodes.filter(
        (n) =>
          worldState.zone[cell(n)] === 1 &&
          ![...reserved, ...safe].some((s) => dist(n, s) < 6) &&
          hasSide(n),
      ),
    ).slice(0, 4);
  for (let o of candidates) {
    let m = cell(o),
      dirs = D.filter((d) => worldState.walls[m + 4 * d]);
    if (!dirs.length) continue;
    let left = pick(dirs),
      front = D[(D.indexOf(left) + 1) % 4],
      U = -left,
      V = -front;
    let room = { ...o, U, V, ux: U % N, uy: Math.trunc(U / N), vx: V % N, vy: Math.trunc(V / N) };
    B.halls.push(room);
    for (let y = -3; y <= 3; y++)
      for (let x = -3; x <= 3; x++) {
        let i = m + U * x + V * y;
        worldState.walls[i] = 0;
        worldState.wind[i] = 0;
        if (y <= -2) B.deck[i] = 1;
        else if (x <= -2 && y <= 2) B.ramp[i] = room;
      }
  }
  courts(B, nodes, z);
  exposeGalleries(B,worldState);
  sealWalls(worldState.walls, B.high);
  markTrail(B);
  reserved.push(...B.courts);
  let allowed = (o) =>
    worldState.zone[cell(o)] &&
    !worldState.walls[cell(o)] &&
    !B.room[cell(o)] &&
    !B.ramp[cell(o)] &&
    reserved.every((s) => dist(s, o) > 2);
  // Ten clear tiles from the outside of each shelter, including lift doors.
  const refuges = B.slab ? [...B.rooms, worldState.cliff] : B.rooms;
  B.spawnClear = new Uint8Array(len);
  for (let i = 0; i < len; i++)
    if (worldState.zone[i] && !worldState.walls[i]) {
      let q = center(i);
      B.spawnClear[i] = refuges.every(
        (o) => max(abs(o.x - q.x) - 3.5, 0) ** 2 + max(abs(o.y - q.y) - 3.5, 0) ** 2 >= 100,
      );
    }
  let spots = shuffle(
    Array.from({ length: len }, (_, i) => i).filter((i) => !worldState.walls[i] && allowed(center(i))),
  );
  let spawns = spots.filter(
    (i) => B.spawnClear[i] && !B.deck[i] && !B.trail[i] && !D.some((d) => B.trail[i + d]),
  );
  let target = z === 1 ? 98 : 110;
  const population = enemyPools[z];
  // Establish the local populations before filling the wilderness.
  for (let tier of [3, 2, 1]) {
    let pool = spawns.filter((i) => worldState.zone[i] === tier);
    const classes = population.tiers[tier];
    // The titan leads the dark zone once and is excluded from subsequent draws.
    const repeats = tier === 3 ? classes.filter((id) => id !== 3) : classes;
    let quota = tier === 3 ? 16 : tier === 2 ? 23 : target - worldState.enemies.length,
      start = worldState.enemies.length;
    for (let i of pool) {
      let n = worldState.enemies.length - start;
      if (n >= quota) break;
      let q = center(i);
      if (worldState.enemies.some((e) => dist(e, q) < 2.05)) continue;
      addEnemy(q, classes[n] ?? pick(repeats));
    }
  }
  for (let h of B.halls) {
    let q = center(cell(h) + h.U * 2 - h.V * 2);
    if (B.spawnClear[cell(q)]) addEnemy({ ...q, z: RISE, sentry: true }, pick(population.sentries));
  }
  for (let n of spawns) {
    if (worldState.enemies.length >= target) break;
    addEnemy(center(n), pick(population.reserve));
  }
  appoint(z, B);
  // Add 30% to ordinary street encounters, keeping the districts and balconies unchanged.
  const street = worldState.enemies.filter(e => e.tier === 1 && !e.boss && !e.sentry);
  const expanded = worldState.enemies.length + Math.round(street.length * .30);
  const corridors = spawns.filter(n => worldState.zone[n] === 1);
  // Prefer passages between rooms, then use the approaches if a passage is occupied.
  const passage = n => n % N % 8 === 0 || Math.floor(n / N) % 8 === 0;
  for (const n of [...corridors.filter(passage), ...corridors.filter(n => !passage(n))]) {
    if (worldState.enemies.length >= expanded) break;
    const q = center(n);
    if (worldState.enemies.every(e => dist(e, q) >= 2.05)) addEnemy(q, pick(population.tiers[1]));
  }
  let count = [15, 7, 5],
    used = [];
  for (let j = 0; j < 3; j++)
    for (let i = 0; i < count[j]; i++) {
      let n = spots.find(
        (n) =>
          !B.deck[n] &&
          used.every((q) => dist(q, center(n)) > 4) &&
          (!j && i < 4 ? worldState.zone[n] === 1 : true),
      );
      if (!n) n = spots.pop();
      let q = center(n),
        h = B.halls[j * 2];
      if (i === count[j] - 1 && h) q = { ...center(cell(h) - 2 * h.V), z: RISE };
      // Move existing pickups into the contested crossings, without increasing supply.
      if(j===0 && i<3){
        const lane=B.lanes[i];
        const drop=lane.slice(3,-3).find(n=>worldState.zone[n]>=2 && !worldState.walls[n] && !B.ramp[n] && !B.deck[n]);
        if(drop) q=center(drop);
      }
      used.push(q);
      supply(q, j);
      if (!j) ammoType(worldState.objects.at(-1), i + z);
    }
  for (let n of spots)
    if (rand() < 0.115 && worldState.zone[n] === 1 && !B.deck[n]) {
      let d = D.find((d) => worldState.walls[n + d]);
      if (!d) continue;
      let a = center(n);
      a.x += (d % N) * 0.38;
      a.y += Math.trunc(d / N) * 0.38;
      worldState.objects.push({ ...a, kind: "flora", art: pick(blooms), size: 0.23 + rand() * 0.32 });
    }

  B.nodes = nodes;
  placeMachinery(B,worldState,z);
  junctions(B, worldState);
  B.population = worldState.enemies.filter(e => !e.boss).map(e => ({ ...e }));
  return B;
}

export { RISE, buildArchitecture };
