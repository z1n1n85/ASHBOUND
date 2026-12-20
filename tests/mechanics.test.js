import { test } from "node:test";
import assert from "node:assert/strict";
import { evaluatePack } from "../src/game/pack.js";
import { geometry } from "../src/engine/geometry.js";
import { palette, packedPalette, quantize, preparePalette } from "../src/engine/palette.js";
import { makeRelay, traceRelay, relayRoutes, turnPort } from "../src/game/relay.js";

test("Only intact cargo inside the pack can form address links and a heavy base", () => {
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
  assert.equal(evaluatePack([{ ...a, y: 2 }]).base, false);
});
test("Weapons cushion cargo across two cells on either axis", () => {
  const parcel = { x: 2, y: 1, w: 2, h: 2, to: 1, hp: 100 };
  const gun = { x: 1, y: 3, w: 3, h: 1, equip: "gun", slot: 0, hp: 1 };
  for (const weapon of [gun, { ...gun, x: 1, y: 0, w: 1, h: 3 }]) {
    const perks = evaluatePack([weapon, parcel]);
    assert.deepEqual([...perks.safe], [parcel]);
    assert.equal(perks.seams.length, 1);
    assert.equal(perks.seams[0].protects, true);
    assert.equal(perks.link, false);
  }
  for (const change of [{ x: 0 }, { right: true }, { hp: 0 }]) {
    assert.equal(evaluatePack([parcel, { ...gun, ...change }]).safe.size, 0);
  }
});
test("A stocked 1×1 pouch cushions each adjacent parcel once, never across corners", () => {
  const pouch = { x: 2, y: 2, w: 1, h: 1, equip: "ammo", slot: 1, hp: 100 };
  const parcel = { x: 0, y: 1, w: 2, h: 2, to: 2, hp: 100 };
  const other = { ...parcel, x: 3 };
  const gun = { x: 0, y: 3, w: 2, h: 1, equip: "gun", slot: 0, hp: 100 };
  const perks = evaluatePack([parcel, pouch, other, gun], [0, 1]);
  assert.deepEqual(perks.safe, new Set([parcel, other]));
  assert.equal(perks.link, false);
  assert.equal(perks.seams.length, 3);
  assert.ok(perks.seams.every((s) => s.protects && !s.links));
  for (const change of [{ y: 3 }, { right: true }, { hp: 0 }]) {
    assert.equal(evaluatePack([parcel, { ...pouch, ...change }], [0, 1]).safe.size, 0);
  }
  assert.equal(evaluatePack([parcel, pouch], [20, 0]).safe.size, 0);
});
test("Only matching ammunition activates a weapon link, neither item counts as protected cargo", () => {
  const gun = { x: 0, y: 1, w: 3, h: 1, equip: "gun", slot: 0, hp: 100 };
  const pouch = { x: 1, y: 0, w: 1, h: 1, equip: "ammo", slot: 0, hp: 100 };
  const perks = evaluatePack([gun, pouch], [1]);
  assert.equal(perks.link, true);
  assert.equal(perks.safe.size, 0);
  assert.deepEqual(perks.seams, [{ q: pouch, b: gun, n: 1, protects: false, links: true }]);
  assert.equal(evaluatePack([gun, pouch], [0]).link, false);
  for (const change of [{ slot: 1 }, { hp: 0 }, { x: 3 }, { right: true }]) {
    assert.equal(evaluatePack([gun, { ...pouch, ...change }], [1, 1]).link, false);
  }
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
