import assert from "node:assert/strict";
import { test } from "node:test";
import { followHeading, mapProjection } from "../src/engine/compass.js";

test("Heading starts aligned, follows the shortest arc and settles independently of frame rate", () => {
  assert.equal(followHeading(null, 1, 0), 1);
  const first = followHeading(Math.PI - 0.1, -Math.PI + 0.1, 1 / 60);
  assert.ok(first > Math.PI - 0.1 && first < Math.PI);
  const run = (hz) => {
    let angle = 0;
    for (let i = 0; i < hz / 5; i++) angle = followHeading(angle, 1, hz ** -1);
    return angle;
  };
  assert.ok(Math.abs(run(30) - run(120)) < 1e-10);
  assert.equal(followHeading(0.9999, 1, 1 / 60), 1);
});

test("Straight ahead maps to up and the full floor fits at every bearing", () => {
  for (let i = 0; i < 360; i++) {
    const a = (i * Math.PI) / 180;
    for (const small of [true, false]) {
      const { c, s, scale } = mapProjection(a, 11, small);
      assert.ok(Math.abs(Math.cos(a) * s + Math.sin(a) * c + 1) < 1e-10);
      if (small) assert.equal(scale, 11);
      else assert.ok(scale * (Math.abs(c) + Math.abs(s)) <= 11 + 1e-10);
    }
  }
});
