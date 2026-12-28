import test from "node:test";
import assert from "node:assert/strict";
import { cell, N, D, center } from "../src/features/world/grid.js";
import { gallery } from "../src/generation/world/galleries.js";

test("All gallery patterns join both ramps above a traversable lower floor", () => {
  for (const w of [15, 23]) for (const h of [15, 23])
    for (const pattern of [0,1,2]) for (const flip of [true,false]) {
      const tiles = () => new Uint8Array(N*N);
      const world = {walls: tiles(), wind: tiles()};
      const b = {deck: tiles(), ramp: [], high: tiles(), halls: [], slabs: []};
      gallery(b, world, {x: 9, y: 17, w, h}, pattern, flip);
      const visible = tiles();
      for (const s of b.slabs)
        for (let i=0; i<s.w; i++) for (let j=0; j<s.h; j++)
          visible[s.x+i+(s.y+j)*N]++;
      assert.deepEqual(visible, b.deck);
      const upper = new Set([b.deck.indexOf(1)]);
      for (const n of upper) {
        assert.ok(!world.walls[n] && !b.ramp[n]);
        for (const d of D) if (b.deck[n+d]) upper.add(n+d);
      }
      assert.equal(upper.size, b.deck.reduce((a,b) => a+b));
      assert.ok(upper.size >= 90);
      assert.equal(b.halls.length, 2);
      for (const r of b.halls) for (const lane of [2,3]) {
        const n = cell(r) - r.U * lane;
        assert.ok(upper.has(n - 2*r.V));
        for (let i=-1; i<=2; i++) assert.equal(b.ramp[n+i*r.V], r);
        assert.ok(!world.walls[n+3*r.V] && !b.deck[n+3*r.V]);
      }
    }
});

test("Arena ramps and decks use the local city elevation", async () => {
  const { arenaGallery } = await import("../src/generation/world/galleries.js");
  const { move, elevation } = await import("../src/features/movement/collision.js");
  const { worldState } = await import("../src/features/world/world.js");
  const { playState } = await import("../src/features/player/play.js");
  const { RISE } = await import("../src/content/world/constants.js");
  for (const z of [0,4,8]) for (const transpose of [false,true]) {
    const tiles = () => new Uint8Array(N*N);
    const world = {walls: tiles(), wind: tiles(), zone: tiles().fill(2)};
    const arch = {deck: tiles(), ramp: [], high: tiles(), halls: [], slabs: [], arena: tiles().fill(1),
      terrain: new Float32Array(N*N).fill(z), terrainVertices: new Float32Array((N+1)**2).fill(z),
      terrainCorners: new Float32Array(N*N*4).fill(z), shutter: [], obstacles: []};
    arenaGallery(arch, world, {x: 20,y:20,w:14,h:14}, 1, transpose);
    Object.assign(worldState, world, {arch});
    for (const r of arch.halls) {
      const start = center(cell(r)-3*r.U+3*r.V);
      const player = playState.player = {...start,z};
      for (let i=0;i<50;i++) move(player,-r.vx*0.1,-r.vy*0.1);
      assert.ok(Math.abs(player.z-z-RISE)<1e-6);
      assert.equal(elevation(player.x,player.y,z),z);
      for (let i=0;i<50;i++) move(player,r.vx*0.1,r.vy*0.1);
      assert.ok(Math.abs(player.z-z)<1e-6);
    }
  }
});
