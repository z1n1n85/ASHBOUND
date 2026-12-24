import { test } from "node:test";
import assert from "node:assert/strict";
import { evaluatePack } from "../src/features/inventory/pack.js";
import { geometry } from "../src/engine/physics/geometry.js";
import { palette, packedPalette, quantize, preparePalette } from "../src/engine/rendering/palette.js";
import { makeRelay, traceRelay, relayRoutes, turnPort } from "../src/generation/world/relay.js";

test("Only aligned sockets conduct across an edge, including after square rotation", () => {
  const a = { x: 0, y: 0, w: 2, h: 2, hp: 100, kg: 11 },
    b = { ...a, x: 2 };
  assert.equal(evaluatePack([a, b]).safe.size, 2);
  assert.ok(evaluatePack([a, b]).base);
  for (const change of [{ y: 1 }, { turn: 1 }, { hp: 0 }, { right: true }, { turn: 2 }])
    assert.equal(evaluatePack([a, { ...b, ...change }]).safe.size, 0);
});
test("A vertical circuit needs a loaded pouch of the same calibre", () => {
  const pouch = { x: 0, y: 0, w: 1, h: 1, hp: 100, equip: "ammo", slot: 0 },
    gun = { ...pouch, equip: "gun", y: 1, w: 2 },
    box = { ...gun, y: 2, equip: null };
  assert.equal(evaluatePack([pouch, gun, box], [1]).seams.length, 2);
  assert.equal(evaluatePack([pouch, gun], [0]).guns.size, 0);
  assert.equal(evaluatePack([pouch, { ...gun, slot: 1 }], [2]).guns.size, 0);
  assert.ok(evaluatePack([pouch, gun], [2]).guns.has(0));
  assert.equal(
    evaluatePack([
      { ...gun, slot: 3 },
      { ...box, name: "Плазма", slot: null },
    ]).seams.length,
    0,
  );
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
