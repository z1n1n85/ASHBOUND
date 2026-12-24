import test from "node:test";
import assert from "node:assert/strict";
import { clients } from "../src/content/items/freight.js";
import { keepers, reaction } from "../src/content/stations/keepers.js";
import { contracts } from "../src/features/contracts/contracts.js";

test("Every station keeps its own identity and responds to the actual handover", () => {
  for (const field of ["face", "name", "greeting", "thanks", "loss"]) {
    assert.equal(new Set(clients.map((name) => keepers[name][field])).size, clients.length);
  }
  for (const person of Object.values(keepers)) {
    assert.equal(reaction(person, [{ hp: 50 }]), person.thanks);
    assert.equal(reaction(person, [{ hp: 98 }, { hp: 49 }]), person.loss);
  }
});
const stops = clients.slice(0, 5).map((name, id) => ({ name, id, x: id ** 2, y: 0 }));
for (const s of stops) s.routes = stops.filter(t => t !== s).slice(1).map(t => t.id);
test("One stable manifest per keeper, with one or two distinct destinations", () => {
  const counts = new Set();
  for (let seed = 0; seed < 500; seed++) {
    for (const from of stops) {
      const offers = contracts(seed, from, stops);
      assert.deepEqual(offers, contracts(seed, from, stops));
      assert.equal(offers.length, 1);
      const [{ targets, parcels, mass }] = offers;
      counts.add(targets.length);
      assert.equal(new Set(targets).size, targets.length);
      assert.ok(targets.every(s => from.routes.includes(s.id)));
      assert.deepEqual(parcels.map(q => q.to), targets.map(s => s.id));
      assert.ok(mass <= 33 && parcels.reduce((n, q) => n + q.w * q.h, 0) <= 16);
    }
  }
  assert.deepEqual([...counts].sort(), [1, 2]);
});

test("Only a confirmed departure consumes the station job", () => {
  assert.deepEqual(contracts(12, {...stops[0], issued: true}, stops), []);
  assert.equal(contracts(12, stops[0], stops).length, 1);
});

test("One round trip uses a valid reverse route and preserves the receiver's own job", () => {
  for (let seed = 0; seed < 80; seed++) {
    const trips = stops.flatMap(from => contracts(seed, from, stops)).filter(o => o.parcels[0].reply);
    assert.equal(trips.length, 1);
    const {targets: [at], parcels: [q]} = trips[0];
    assert.ok(at.routes.includes(q.reply.to));
    const reply = {...q.reply, orderId: 7};
    const [leg] = contracts(seed, {...at, issued: true, returns: [reply]}, stops);
    assert.ok(leg.returning);
    assert.equal(leg.parcels[0].orderId, 7);
    assert.equal(leg.targets[0].id, reply.to);
    assert.ok(!leg.parcels[0].reply);
  }
});
