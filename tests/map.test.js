import { test } from "node:test";
import assert from "node:assert/strict";
import { makeMap, sealWalls } from "../src/generation/world/map.js";
import { connectRoads, markTrail } from "../src/generation/world/crossings.js";
import { worldState as w } from "../src/features/world/world.js";
import { N, D, cell, blocks } from "../src/features/world/grid.js";
import { reseed } from "../src/shared/random.js";

import { buildWasteland } from "../src/generation/world/wasteland.js";
test("Single wasteland has five arenas, three bosses and safe routes", () => {
  for(let seed=0;seed<100;seed++){
    reseed(seed*647);
    const nodes=makeMap(), sites=[nodes[0],nodes[blocks-1],nodes.at(-1),nodes.at(-blocks),nodes[60]];
    const B=buildWasteland(nodes,sites,{
      addEnemy:(q,id)=>w.enemies.push({...q,id}), appoint:(z,B,e)=>{assert.ok(e);e.boss={z}},
      supply:(q,id)=>w.objects.push({...q,id}), ammoType:()=>{}
    });
    assert.equal(B.areas.length,5);
    assert.equal(B.landmarks.length,5);
    assert.equal(w.enemies.filter(e=>e.boss).length,3);
    assert.ok(w.enemies.every(e=>B.arena[cell(e)]));
    const seen=new Set([cell(sites[0])]);
    for(const n of seen)for(const d of D)if(!w.walls[n+d]&&w.zone[n+d]<2)seen.add(n+d);
    for(const s of sites)assert.ok(seen.has(cell(s)),String(seed));
    assert.ok(w.zone.filter(z=>z===1).length>N*N*.75);
    assert.ok(B.terrain.some(h=>h>.5)&&B.terrain.some(h=>h<-.5));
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
