import { test } from "node:test";
import assert from "node:assert/strict";
import { makeMap, sealWalls } from "../src/generation/world/map.js";
import { connectRoads, markTrail } from "../src/generation/world/crossings.js";
import { worldState as w } from "../src/features/world/world.js";
import { N, D, cell, center, blocks } from "../src/features/world/grid.js";
import { reseed } from "../src/shared/random.js";

import { labyrinthSites, buildWasteland } from "../src/generation/world/wasteland.js";
test("Single wasteland has mandatory arenas, three bosses and connected routes", () => {
  for(let seed=0;seed<128;seed++){
    reseed(seed*647);
    const nodes=makeMap(), sites=labyrinthSites();
    const B=buildWasteland(nodes,sites,{
      addEnemy:(q,id)=>w.enemies.push({...q,id}), appoint:(z,B,e)=>{assert.ok(e);e.boss={z}},
      supply:(q,id)=>w.objects.push({...q,id}), ammoType:()=>{}
    });
    assert.equal(B.areas.length,6);
    const graph=B.roomGraph;
    assert.equal(graph.shelters.length,5);
    assert.equal(graph.arenas.length,6);
    assert.ok(graph.edges.length>=graph.rooms.length-1);
    assert.ok(B.terrain.every(Number.isFinite));
    assert.ok(new Set(graph.levels).size===3);
    for(let gate=1;gate<=6;gate++){
      const tiles=Array.from(B.arena.keys()).filter(n=>B.arena[n]===gate);
      assert.ok(tiles.length>0);
      assert.equal(tiles.filter(n=>B.ramp[n]).length,16);
      assert.ok(tiles.filter(n=>B.deck[n]).length>=tiles.length/3);
    }
    assert.equal(w.enemies.filter(e=>e.boss).length,3);
    assert.ok(w.enemies.some(e=>!B.arena[cell(e)]));
    const seen=new Set([cell(sites[0])]);
    for(const n of seen)for(const d of D)if(!w.walls[n+d])seen.add(n+d);
    for(const s of sites)assert.ok(seen.has(cell(s)),`seed ${seed}: disconnected shelter`);
    for(const i of graph.arenas)assert.ok(seen.has(cell(graph.rooms[i])),`seed ${seed}: disconnected arena`);
    assert.equal(B.landmarks.length,5);
    for(const n of graph.arenas)assert.ok(sites.every(s=>Math.hypot(s.x-graph.rooms[n].x,s.y-graph.rooms[n].y)>=30));
    for(const e of w.enemies)if(!B.arena[cell(e)])assert.ok(sites.every(s=>Math.hypot(s.x-e.x,s.y-e.y)>=30));
    assert.equal(N,160);
    assert.ok(w.walls.filter(Boolean).length>N*N*.2);
    assert.ok(w.walls.filter(Boolean).length<N*N*.9);
    assert.ok(new Set(w.walls).size>=8);
    assert.ok(B.high.some(h=>h===1));
    // Shelter perimeter must meet the rendered roof (z=1.33).
    for(const s of sites)for(let y=-3;y<=3;y++)for(let x=-3;x<=3;x++){
      if(Math.max(Math.abs(x),Math.abs(y))!==3)continue;
      const n=cell(s)+x+y*N;
      if(B.shutter[n])continue;
      assert.ok(w.walls[n]);
      assert.ok(B.high[n]>=1.33, `shelter wall gap at ${n}`);
    }
    assert.ok(B.slabs.length>0);
    assert.ok(B.rooms.slice(0,5).every(r=>r.doors.length===1));
    assert.equal(w.zone[cell(B.areas[0].rooms[0])],2);
    assert.equal(w.zone[cell(B.areas[5].rooms[0])],2);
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
