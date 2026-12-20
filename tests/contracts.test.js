import test from "node:test";
import assert from "node:assert/strict";
import { clients } from "../src/data/freight.js";
import { keepers, reaction } from "../src/data/keepers.js";
import { contracts } from "../src/game/contracts.js";

test("A loaded courier can take extra parcels, return to the start and revisit served stops", () => {
  const stops = Array.from({ length: 5 }, (_, id) => ({ id }));
  const served = new Set(stops.map((s) => s.id));
  const pending = [{ to: 2, orderId: 1 }];
  const seen = new Set();
  for (let n = 1; n < 80; n++) {
    const [small, pair] = contracts(456, n, stops[1], stops, served, pending);
    assert.equal(small.parcels.length, 1);
    assert.ok(small.mass <= 7);
    assert.equal(pair.targets.length, 2);
    assert.ok(pair.targets.every((s) => s.id !== 1 && s.id !== 2));
    seen.add(small.parcels[0].to);
  }
  assert.ok(seen.has(0));
  assert.deepEqual(pending, [{ to: 2, orderId: 1 }]);
});

test("Every station keeps its own identity and responds to the actual handover", () => {
  for (const field of ["face", "name", "greeting", "thanks", "loss"]) {
    assert.equal(new Set(clients.map((name) => keepers[name][field])).size, clients.length);
  }
  for (const person of Object.values(keepers)) {
    assert.equal(reaction(person, [{ hp: 50 }]), person.thanks);
    assert.equal(reaction(person, [{ hp: 98 }, { hp: 49 }]), person.loss);
  }
});
test("Orders keep stable station IDs and remain available beyond the original itinerary", () => {
  const stops = clients.slice(0, 5).map((name, id) => ({ name, id }));
  for (let seed = 1; seed <= 100; seed++)
    for (const leg of [0, 1, 2, 4, 50, 10000])
      for (const from of stops) {
        const offers = contracts(seed, leg, from, stops);
        assert.deepEqual(offers, contracts(seed, leg, from, stops));
        assert.equal(offers.length, 2);
        for (const [i, { targets, parcels, mass }] of offers.entries()) {
          assert.equal(new Set(targets).size, i + 1);
          assert.equal(parcels.length, i + 2);
          assert.ok(targets.every((s) => s !== from));
          assert.ok(parcels.every((q) => targets.includes(stops[q.to]) && q.right && q.hp === 100));
          assert.equal(new Set(parcels.map((q) => q.to)).size, targets.length);
          assert.ok(mass <= 33 && parcels.reduce((n, q) => n + q.w * q.h, 0) <= 16);
          assert.ok(parcels.some((q) => q.kg >= 10));
        }
      }
});
