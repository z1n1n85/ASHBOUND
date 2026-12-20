import test from "node:test";
import assert from "node:assert/strict";
import { clients } from "../src/data/freight.js";
import { keepers, reaction } from "../src/data/keepers.js";
import { contracts } from "../src/game/contracts.js";

test("Every station keeps its own identity and responds to the actual handover", () => {
  for (const field of ["face", "name", "greeting", "thanks", "loss"]) {
    assert.equal(new Set(clients.map((name) => keepers[name][field])).size, clients.length);
  }
  for (const person of Object.values(keepers)) {
    assert.equal(reaction(person, [{ hp: 50 }]), person.thanks);
    assert.equal(reaction(person, [{ hp: 98 }, { hp: 49 }]), person.loss);
  }
});
test("Orders fit the packing budget and cannot send a courier to the issuer or an old address", () => {
  const stops = clients.slice(0, 5).map((name, id) => ({ name, id }));
  for (let seed = 1; seed <= 100; seed++)
    for (let leg = 0; leg <= 4; leg++)
      for (const from of stops) {
        const offers = contracts(seed, leg, from, stops);
        assert.deepEqual(offers, contracts(seed, leg, from, stops));
        assert.equal(offers.length, Math.min(2, 4 - leg - Number(from.id > leg)));
        for (const [i, { targets, parcels, mass }] of offers.entries()) {
          assert.equal(new Set(targets).size, i + 1);
          assert.equal(parcels.length, i + 2);
          assert.ok(targets.every((s) => s.id > leg && s !== from));
          assert.ok(parcels.every((q) => targets[q.to - leg - 1] && q.right && q.hp === 100));
          assert.equal(new Set(parcels.map((q) => q.to)).size, targets.length);
          assert.ok(mass <= 33 && parcels.reduce((n, q) => n + q.w * q.h, 0) <= 16);
          assert.ok(parcels.some((q) => q.kg >= 10));
        }
      }
});
