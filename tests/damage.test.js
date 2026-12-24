import { test } from "node:test";
import assert from "node:assert/strict";
import { enemyDamage, species, weaponDamage } from "../src/content/enemies/enemies.js";

test("All enemy and boss hits deal 75% of their previous damage in every zone", () => {
  for (const type of [...species, { damage: 29 }, { damage: 25 }, { damage: 17 }]) {
    for (const tier of [1, 2, 3]) {
      const previousMelee = 2 * Math.round(type.damage * (tier === 3 ? 1.32 : 1));
      const previousShot = 2 * Math.round(type.damage * (tier === 3 ? 1.18 : 1));
      assert.equal(enemyDamage(type, tier, false), previousMelee * 0.75);
      assert.equal(enemyDamage(type, tier, true), previousShot * 0.75);
    }
  }
});
test("All weapons hit all enemies, needles pierce machinery", () => {
  for (const id of species.keys()) {
    for (const slot of [0, 1, 2, 3]) {
      assert.equal(weaponDamage(100, slot, { id }), slot === 2 && [1, 3, 6].includes(id) ? 150 : 100);
    }
  }
  assert.equal(weaponDamage(212, 2, { id: 1, echo: true }), 212);
  assert.equal(weaponDamage(212, 2, { boss: { z: 1 } }), 318);
});
