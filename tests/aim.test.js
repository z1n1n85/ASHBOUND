import test from "node:test";
import assert from "node:assert/strict";
import { aimHeight, pitchAfter } from "../src/engine/aim.js";

test("Pitch stays where released and stops at 40 degrees either way", () => {
  const max = 40 * Math.PI / 180;
  assert.equal(pitchAfter(0, 100), max);
  assert.equal(pitchAfter(0, -100), -max);
  assert.equal(pitchAfter(0.13, 0), 0.13);
});

test("Elevation separates distant targets and follows airborne actors", () => {
  const low = { z: 0, size: 1 }, high = { z: 1.22, size: 1 };
  const up = Math.atan(1.22 / 5);
  assert.equal(aimHeight(low, high, 5, 0, 0), null);
  assert.equal(aimHeight(high, low, 5, 0, 0), null);
  assert.ok(aimHeight(low, high, 5, up, 0) > 1.22);
  assert.ok(aimHeight(high, low, 5, -up, 0) < 1);
  assert.equal(aimHeight(low, low, 5, up, 0), null);
  assert.equal(aimHeight(low, { ...low, air: 0.7 }, 5, 0, 0), null);
});
