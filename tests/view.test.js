import { test } from "node:test";
import assert from "node:assert/strict";
import { focalLength, setFov, viewState } from "../src/core/state/view.js";

test("Horizontal FOV preserves the original lens and widens up to 110 degrees", () => {
  setFov(-10);
  assert.equal(focalLength(512), 277);
  for (let angle = 86; angle <= 110; angle++) {
    const previous = focalLength(512);
    setFov(angle);
    assert.ok(focalLength(512) < previous);
    assert.ok(Math.abs((360 * Math.atan(256 / focalLength(512))) / Math.PI - angle) < 1e-8);
  }
  setFov(999);
  setFov(NaN);
  assert.equal(viewState.fov, 110);
  setFov(85);
});
