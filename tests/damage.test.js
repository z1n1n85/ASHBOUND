import { test } from "node:test";
import assert from "node:assert/strict";
import { species, weaponDamage } from "../src/data/enemies.js";

test("All weapons hit all enemies, needles pierce machinery", () => {
  for (const id of species.keys()) {
    for (const slot of [0, 1, 2, 3]) {
      assert.equal(weaponDamage(100, slot, { id }), slot === 2 && [1, 3, 6].includes(id) ? 150 : 100);
    }
  }
  assert.equal(weaponDamage(212, 2, { id: 1, echo: true }), 212);
  assert.equal(weaponDamage(212, 2, { boss: { z: 1 } }), 318);
});
