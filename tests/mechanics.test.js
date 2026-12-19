import { test } from "node:test";
import assert from "node:assert/strict";
import { evaluatePack } from "../src/game/pack.js";
import { geometry } from "../src/engine/geometry.js";
import { palette, packedPalette, quantize, preparePalette } from "../src/engine/palette.js";
import { makeRelay, traceRelay, relayRoutes, turnPort } from "../src/game/relay.js";

test("Packing bonuses require intact cargo in the backpack", () => {
  const a = { x: 0, y: 3, w: 3, h: 2, kg: 15, to: 1, hp: 100 };
  const b = { x: 3, y: 2, w: 2, h: 3, kg: 14, to: 2, hp: 100 };
  for (let y of [2, 1, 0]) {
    const f = evaluatePack([a, { ...b, y }]);
    assert.equal(f.link, y > 0);
    assert.equal(f.base, true);
    assert.equal(f.safe.size, y === 2 ? 2 : 0);
  }
  assert.equal(evaluatePack([a, { ...b, hp: 0 }]).link, false);
  assert.equal(evaluatePack([a, { ...b, right: true }]).safe.size, 0);

  assert.equal(evaluatePack([a, { ...b, equip: "gun" }]).link, false);
  assert.equal(evaluatePack([a, { ...b, equip: "ammo" }]).safe.size, 0);
  assert.equal(evaluatePack([{ ...a, y: 2 }]).base, false);
});
test("Ray distance and flood-fill predecessor", () => {
  const walls = Uint8Array.from([1, 1, 1, 1, 1, 0, 0, 1, 1, 1, 1, 1]);
  assert.equal(geometry.trace(walls, 4, 1.5, 1.5, 1, 0).d, 1.5);
  assert.equal(geometry.flood(walls, 4, [1, -1, 4, -4], null, 5)[6], 5);
});
test("The final palette contains 16 fixed colours", () => {
  assert.equal(new Set(palette).size, 16);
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
