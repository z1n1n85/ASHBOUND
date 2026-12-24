import { test } from "node:test";
import assert from "node:assert/strict";
import { stepOmen } from "../src/features/exploration/omens.js";
test("Omens wait outside, expire, never repeat and stop in shelters", () => {
  const r = {},
    step = (dt, out = true) => stepOmen(r, dt, out, () => 0);
  step(90, false);
  assert.ok(!r.omen);
  step(20);
  assert.ok(!r.omen);
  step(6);
  assert.equal(r.omen, "eclipse");
  step(25);
  assert.ok(!r.omen);
  step(44);
  assert.equal(r.omen, "ash");
  step(1, false);
  assert.ok(!r.omen);
});
