import { battleScore } from "../src/features/audio/battle.js";
import { test } from "node:test";
import assert from "node:assert/strict";
import { musicId } from "../src/features/audio/ambience.js";
test("Four three-minute ambiences loop independently of combat and mute", () => {
  const id = (time) => musicId(true, false, time);
  assert.deepEqual([0, 179.99, 180, 360, 540, 720].map(id), [0, 0, 2, 3, 4, 0]);
  assert.equal(musicId(true, true, 179), 1);
  assert.equal(musicId(true, true, 182), 1);
  assert.equal(musicId(false, true, 183), -1);
  assert.equal(id(186), 2);
});
test("Battle score has two distinct audible channels and no clipped samples", () => {
  const score = battleScore();
  let part;
  do {
    part = score.next();
  } while (!part.done);
  const { rate, channels } = part.value;
  assert.equal(channels.length, 2);
  for (const channel of channels) {
    assert.equal(channel.length, rate * 28.16);
    assert.ok(channel.every((v) => Number.isFinite(v) && Math.abs(v) < 1));
    assert.ok(channel.some((v) => Math.abs(v) > 0.2));
  }
  assert.ok(channels[0].some((v, i) => Math.abs(v - channels[1][i]) > 0.03));
});
