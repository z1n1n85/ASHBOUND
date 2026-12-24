import { test } from "node:test";
import assert from "node:assert/strict";
import { replenishOnEntry } from "../src/features/enemies/bestiary.js";

test("Only entering a shelter refreshes the floor, without healing or reviving bosses", () => {
  const boss = { boss: {}, hp: 77 };
  const enemies = [boss];
  const arch = { room: [0,1,1,2,0], population: [{ id: 2, hp: 110 }] };
  const world = { arch, zone: [1,0,0,0,0], enemies, shots: [{}] };
  replenishOnEntry(world, 0, 3);
  replenishOnEntry(world, 0, 4);
  assert.equal(enemies.length, 1);
  replenishOnEntry(world, 0, 1);
  assert.equal(enemies.length, 2);
  assert.ok(enemies.includes(boss));
  assert.equal(boss.hp, 77);
  assert.equal(world.shots.length, 0);
  const mob = enemies.find(e => !e.boss);
  mob.hp = 5;
  replenishOnEntry(world, 1, 2);
  assert.equal(mob.hp, 5);
  assert.ok(enemies.includes(mob));
  enemies.splice(enemies.indexOf(boss), 1);
  replenishOnEntry(world, 0, 1);
  assert.deepEqual(enemies, [{ id: 2, hp: 110 }]);
});
