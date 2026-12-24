import { test } from "node:test";
import assert from "node:assert/strict";
import { evaluatePack } from "../src/features/inventory/pack.js";
import { geometry } from "../src/engine/physics/geometry.js";
import { palette, packedPalette, quantize, preparePalette } from "../src/engine/rendering/palette.js";
import { makeRelay, traceRelay, relayRoutes, turnPort } from "../src/generation/world/relay.js";

test("Only authored matching ports activate the owning item", () => {
  const a={x:0,y:0,w:1,h:1,hp:100,ports:[{side:"right",color:"red"}],affinity:{requires:{red:1},effect:"shield"}};
  const b={x:1,y:0,w:1,h:1,hp:100,ports:[{side:"left",color:"red"}]};
  assert.equal(evaluatePack([a,b]).safe.has(a),true);
  assert.equal(evaluatePack([a,b]).safe.has(b),false);
  for(const change of [{y:1},{turn:1},{hp:0},{right:true},{ports:[]}])
    assert.equal(evaluatePack([a,{...b,...change}]).safe.size,0);
});
test("Rotated rectangular ports stay on the correct edge",()=>{
  const a={x:0,y:0,w:1,h:2,turn:1,hp:100,ports:[{side:"right",color:"blue",offset:0}],affinity:{requires:{blue:1},effect:"shield"}};
  const b={x:0,y:2,w:1,h:1,hp:100,ports:[{side:"top",color:"blue"}]};
  assert.equal(evaluatePack([a,b]).safe.has(a),true);
});
test("Ray distance and flood-fill predecessor", () => {
  const walls = Uint8Array.from([1, 1, 1, 1, 1, 0, 0, 1, 1, 1, 1, 1]);
  assert.equal(geometry.trace(walls, 4, 1.5, 1.5, 1, 0).d, 1.5);
  assert.equal(geometry.flood(walls, 4, [1, -1, 4, -4], null, 5)[6], 5);
});
test("The final palette contains 24 fixed colours", () => {
  assert.equal(new Set(palette).size, 24);
  preparePalette();
  assert.deepEqual([...quantize(Uint32Array.from(packedPalette))], packedPalette);
  const swatches = Uint32Array.from(
    { length: 32768 },
    (_, i) => (i & 31) * 8 + ((i >> 5) & 31) * 2048 + (i >> 10) * 524288,
  );
  assert([...quantize(swatches)].every((c) => packedPalette.includes(c)));
});
test("4096 lift seeds cover all 8 circuits, each initially open and solvable", () => {
  const covered = new Set();
  for (let seed = 0; seed < 4096; seed++) {
    const { ports } = makeRelay(seed);
    const path = relayRoutes.find((row) => ports.every((mask, i) => !!mask === row.includes(i)));
    assert(path);
    covered.add(path);
    assert(!traceRelay(ports).ready);
    for (let j = 0; j < path.length; j++) {
      const i = path[j],
        dir = (other) => 1 << [-3, 1, 3, -1].indexOf(other - i);
      const target = (j === 0 ? 8 : dir(path[j - 1])) | (j === path.length - 1 ? 2 : dir(path[j + 1]));
      for (let r = 0; r < 4 && ports[i] !== target; r++) ports[i] = turnPort(ports[i]);
      assert.equal(ports[i], target);
    }
    assert(traceRelay(ports).ready);
  }
  assert.equal(covered.size, 8);
});

test("Relic with affinity needs its own matching link", () => {
  const a={x:0,y:0,w:1,h:1,hp:100,equip:"relic",relic:2,ports:[{side:"right",color:"red"}],affinity:{requires:{red:1},effect:"relic"}};
  const b={x:1,y:0,w:1,h:1,hp:100,ports:[{side:"left",color:"red"}]};
  assert.equal(evaluatePack([a]).relics.size,0);
  assert(evaluatePack([a,b]).relics.has(2));
});
