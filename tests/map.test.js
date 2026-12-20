import { test } from "node:test";
import assert from "node:assert/strict";
import { makeMap, districts } from "../src/game/map.js";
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
