import test from "node:test";
import assert from "node:assert/strict";
import { goods } from "../src/content/items/freight.js";
import { bounty, species } from "../src/content/enemies/enemies.js";
import { contracts } from "../src/features/contracts/contracts.js";
import { deliveries, fee, payment } from "../src/features/contracts/payment.js";
test("Every freight type pays at half integrity and incurs a penalty below it", () => {
  for (let [name] of goods) {
    assert.ok(fee({ name, hp: 50 }) > 0);
    assert.ok(fee({ name, hp: 49 }) < 0);
  }
  const wreck = { name: "Сплав", hp: 0 };
  assert.equal(payment([wreck], 7), -7);
  assert.equal(
    payment(
      [
        { ...wreck, shared: true },
        { name: "Семена", hp: 100, shared: true },
      ],
      99,
    ),
    -25,
  );
});

test("Monster bounties stay below the lowest successful delivery", () => {
  assert.equal(bounty.length, species.length);
  assert.equal(Math.min(...bounty), 3);
  assert.equal(Math.max(...bounty), 10);
  assert.equal(bounty[3], 10);
});
test("Each address pays 50–150, with item previews matching settlement in either order", () => {
  const stops = [0, 1, 2, 3, 4].map((id) => ({ id, routes: [2,3,4] }));
  for (let seed = 0; seed < 500; seed++) {
    for (const { parcels, targets } of contracts(seed, stops[0], stops)) {
      for (let i = targets.length; i > 0; i--) {
        const batch = parcels.filter((q) => q.to === targets[i - 1].id);
        const full = payment(batch, 0);
        assert.equal(
          full,
          batch.reduce((sum, q) => sum + fee(q), 0),
        );
        assert.ok(full >= 50 && full <= 150);
        for (const q of batch) q.hp = 50;
        assert.ok(payment(batch, 0) >= 50 && payment(batch, 0) <= full);
        for (const q of batch) q.hp = 49;
        assert.ok(payment(batch, 100) < 0);
      }
    }
  }
});

test("Backpack groups cargo by recipient and updates the actual settlement after damage", () => {
  const stops = [{ id: 0 }, { id: 1 }, { id: 2 }];
  const a = { name: "Плазма", to: 0, hp: 100 };
  const b = { name: "Семена", to: 0, hp: 100 };
  const heart = { heart: 0, to: 2, hp: 80 };
  const items = [a, heart, { equip: "ammo" }, b];
  assert.deepEqual(deliveries(items, stops, 12), [
    { station: stops[0], cargo: [a, b], amount: 165 },
    { station: stops[2], cargo: [heart], amount: 120 },
  ]);
  a.hp = 10;
  assert.equal(deliveries(items, stops, 12)[0].amount, -12);
  assert.deepEqual(deliveries([], stops, 12), []);
});
