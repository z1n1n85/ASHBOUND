import test from "node:test";
import assert from "node:assert/strict";
import { goods } from "../src/data/freight.js";
import { fee, payment } from "../src/game/payment.js";
test("Every freight type pays at half integrity and incurs a penalty below it", () => {
  for (let [name] of goods) {
    assert.ok(fee({ name, hp: 50 }) > 0);
    assert.ok(fee({ name, hp: 49 }) < 0);
  }
  const wreck = { name: "Сплав", hp: 0 };
  assert.equal(payment([wreck], 7), -7);
  assert.equal(payment([wreck, { name: "Семена", hp: 100 }], 99), -20);
});
