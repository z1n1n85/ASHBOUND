import { test } from "node:test";
import assert from "node:assert/strict";
import { makeMap, districts, sealWalls } from "../src/game/map.js";
import { connectRoads, markTrail } from "../src/game/crossings.js";
import { worldState as w } from "../src/state/world.js";
import { N, D, cell, blocks } from "../src/engine/grid.js";
import { reseed } from "../src/engine/random.js";

test("Expanded floors keep corners, crossings and bypasses connected without entering hostile districts", () => {
  assert.equal(N, 81);
  for (let seed = 0; seed < 48; seed++) {
    reseed(seed * 647);
    const nodes = makeMap();
    assert.equal(nodes.length, blocks ** 2);
    const sites = [nodes[0], nodes[blocks - 1], nodes.at(-1), nodes.at(-blocks), nodes[44]];
    const B = { sites, areas: districts(nodes, sites, [[sites[0], sites[2]]]) };
    assert.deepEqual(
      B.areas.map((a) => a.tier),
      [3, 2, 2],
    );
    connectRoads(B, nodes, sites);
    markTrail(B);
    assert.equal(B.cables.length, 2);
    assert.equal(cell(B.cables[0].end), cell(B.cables[1]));
    const seen = new Set([cell(sites[0])]);
    for (const n of seen) {
      assert.equal(w.walls[n], 0);
      assert.equal(w.zone[n], 1);
      for (const d of D) if (B.trail[n + d]) seen.add(n + d);
    }
    for (const s of [...sites, ...B.cables]) assert.ok(seen.has(cell(s)), String(seed));
    for (let i = 0; i < N; i++)
      for (let n of [i, N * N - 1 - i, i * N, i * N + N - 1]) assert.ok(w.walls[n]);
  }
});

test("All first-hit walls reach three blocks, including recessed edges and interior walls", () => {
  const high = new Float32Array(N * N).fill(1.25);
  const walls = new Uint8Array(N * N);
  walls[0] = 9;
  walls[N + 1] = 4;
  walls[N + 3] = 16;
  high[N + 3] = 5.8;
  sealWalls(walls, high);
  for (let i = 0; i < N; i++) {
    for (const n of [i, N * N - 1 - i, i * N, i * N + N - 1]) {
      assert.ok(walls[n]);
      assert.equal(high[n], 3);
    }
  }
  assert.equal(walls[0], 9);
  assert.equal(walls[N + 1], 4);
  assert.equal(high[N + 1], 3);
  assert.ok(high[N + 3] > 5.79);
  assert.equal(high[N + 2], 1.25);
  assert.equal(walls[N + 2], 0);
});
