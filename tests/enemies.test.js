import { test } from "node:test";
import assert from "node:assert/strict";
import { enemyPools, species } from "../src/content/enemies/enemies.js";

test("Ground, balcony and reserve spawns respect each floor's bestiary", () => {
  const expected = [
    [0, 1, 2, 3, 4, 6],
    [0, 1, 3, 4],
    [0, 1, 3, 4, 5, 7],
  ];
  assert.equal(enemyPools.length, expected.length);
  for (const [level, { tiers, sentries, reserve }] of enemyPools.entries()) {
    const all = [...tiers.flat(), ...sentries, ...reserve];
    assert.deepEqual(
      [...new Set(all)].sort((a, b) => a - b),
      expected[level],
    );
    assert.ok(sentries.every((id) => species[id].shot > 0));
    assert.ok([tiers[1], tiers[2], tiers[3], sentries, reserve].every((pool) => pool.length > 0));
    assert.equal(tiers[3][0], 3);
    assert.ok(tiers[3].length > 1);
    assert.equal(all.filter((id) => id === 3).length, 1);
  }
});
