import { test } from "node:test";
import assert from "node:assert/strict";
import { musicId } from "../src/engine/ambience.js";
test("Four three-minute ambiences loop independently of combat and mute", () => {
  const id = (time) => musicId(true, false, time);
  assert.deepEqual([0, 179.99, 180, 360, 540, 720].map(id), [0, 0, 2, 3, 4, 0]);
  assert.equal(musicId(true, true, 179), 1);
  assert.equal(musicId(true, true, 182), 1);
  assert.equal(musicId(false, true, 183), -1);
  assert.equal(id(186), 2);
});
