import { test } from "node:test";
import assert from "node:assert/strict";
import { makeMap, sealWalls } from "../src/generation/world/map.js";
import { connectRoads, markTrail } from "../src/generation/world/crossings.js";
import { worldState as w } from "../src/features/world/world.js";
import { N, D, cell, center, blocks } from "../src/features/world/grid.js";
import { reseed } from "../src/shared/random.js";

import { labyrinthSites, buildWasteland } from "../src/generation/world/wasteland.js";
test("Single wasteland has mandatory arenas, three bosses and connected routes", () => {
  for(let seed=0;seed<32;seed++){
    reseed(seed*647);
    const nodes=makeMap(), sites=labyrinthSites();
    const B=buildWasteland(nodes,sites,{
      addEnemy:(q,id)=>w.enemies.push({...q,id}), appoint:(z,B,e)=>{assert.ok(e);e.boss={z}},
      supply:(q,id)=>w.objects.push({...q,id}), ammoType:()=>{}
    });
    assert.equal(B.areas.length,6);
    assert.equal(B.landmarks.length,5);
    assert.equal(w.enemies.filter(e=>e.boss).length,3);
    assert.ok(w.enemies.some(e=>!B.arena[cell(e)]));
    for(const start of sites){
      for(const safe of [false,true]){
        const seen=new Set([cell(start)]);
        for(const n of seen)for(const d of D)if(!w.walls[n+d]&&(!safe||!B.arena[n+d]))seen.add(n+d);
        for(const s of sites)assert.equal(seen.has(cell(s)),!safe||s===start,`seed ${seed}, safe ${safe}`);
      }
    }
    for(let n=0;n<N*N;n++)if(w.zone[n]>=2)assert.ok(sites.every(s=>Math.hypot(s.x-center(n).x,s.y-center(n).y)>=30));
    for(const e of w.enemies)assert.ok(sites.every(s=>Math.hypot(s.x-e.x,s.y-e.y)>=(B.arena[cell(e)]?30:30)));
    assert.equal(N,160);
    assert.ok(w.walls.filter(Boolean).length>N*N*.4);
    assert.ok(B.terrain.every(h=>h===0));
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
