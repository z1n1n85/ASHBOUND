import { test, beforeEach } from "node:test";
import assert from "node:assert/strict";
import { start, respawn } from "../src/core/session.js";
import { makeLayers } from "../src/generation/world/layers.js";
import { playState as game } from "../src/features/player/play.js";
import { deviceState } from "../src/features/player/device.js";
import { worldState as world } from "../src/features/world/world.js";
import { cell } from "../src/features/world/grid.js";
import { menuState as ui } from "../src/ui/menu.js";
import { movePlayer } from "../src/features/movement/movement.js";
import { move, doorStep } from "../src/features/movement/collision.js";
import { bagState as bag } from "../src/features/inventory/bag.js";
import { weigh } from "../src/features/inventory/inventory.js";
import { selectItem } from "../src/features/inventory/placement.js";
import { togglePack } from "../src/features/inventory/drop.js";
import { endBag, openTerminal, declineOrder } from "../src/features/inventory/transfer.js";
import { contactKey } from "../src/features/contracts/contact.js";
import { payment } from "../src/features/contracts/payment.js";
import { hurt, damageCargo } from "../src/features/player/damage.js";
import { fireWeapon, collectAmmo } from "../src/features/combat/weapons.js";
import { atWarden, transact, offer, weaponItem } from "../src/features/trading/trade.js";

beforeEach(() => start(987));
function at(o) {
  const { x, y, z } = o;
  Object.assign(game.player, { x, y, z });
}
test("City generation leaves the current session intact and repeats exactly", () => {
  const before = world.layers[1],
    copy = makeLayers(987);
  assert.equal(world.layers[1], before);
  assert.notEqual(copy.layers[1], before);
  for (const key of ["walls", "zone", "enemies", "objects"])
    assert.deepEqual(copy.layers[1][key], before[key]);
  assert.deepEqual(copy.layers[1].arch.terrain, before.arch.terrain);
  assert.deepEqual(
    world.stops.map((s) => s.contentId),
    ["sluice", "radar", "hospital", "quarry", "mine"],
  );
  // The reserved transition strips change the seeded layout and population.
  assert.equal(world.enemies.length, 93);
});
test("Loading can be declined, retried and settled at the receiver after damage", () => {
  at(world.stops[0]);
  assert.ok(openTerminal());
  contactKey("yes");
  assert.equal(ui.mode, "bag");
  endBag(true);
  assert.equal(ui.mode, "cancelLoad");
  declineOrder();
  assert.equal(game.run.accepted, 0);
  assert.equal(bag.items.length, 0);
  contactKey("yes");
  selectItem();
  selectItem();
  endBag();
  assert.equal(game.run.accepted, 1);
  assert.equal(world.stops[0].issued, true);
  assert.equal(bag.bagMass, 11);
  damageCargo(9);
  const parcel = bag.items[0];
  assert.equal(parcel.hp, 91);
  const expected = payment(bag.items, 0);
  at(world.stops[parcel.to]);
  assert.ok(openTerminal());
  endBag();
  assert.equal(ui.mode, "bag");
  assert.equal(game.run.coins, 0);
  selectItem();
  selectItem();
  endBag();
  assert.equal(game.run.coins, expected);
  assert.equal(game.run.quality, 91);
  assert.equal(game.run.delivered, 1);
  assert.equal(bag.bagMass, 0);
  assert.equal(game.run.checkpoint, parcel.to);
  assert.equal(ui.mode, "contact");
});
test("Weight, pack removal, sprint, fall and active protection interact", () => {
  const a = {
    x: 0,
    y: 0,
    w: 1,
    h: 1,
    right: false,
    hp: 100,
    kg: 12,
    ports: [{ side: "right", color: "red" }],
    affinity: { requires: { red: 1 }, effect: "shield" },
  };
  const b = {
    x: 1,
    y: 0,
    w: 1,
    h: 1,
    right: false,
    hp: 100,
    kg: 6,
    ports: [{ side: "left", color: "red" }],
  };
  bag.items = [a, b];
  weigh();
  assert.ok(bag.bias < 0);
  assert.ok(bag.perks.safe.has(a));
  togglePack();
  damageCargo(9);
  assert.equal(a.hp, 100);
  assert.equal(bag.bagMass, 0);
  togglePack();
  assert.equal(bag.bagMass, 18);
  const p = game.player;
  deviceState.keys.add("KeyW");
  deviceState.keys.add("ShiftLeft");
  const x = p.x;
  movePlayer(0.02);
  assert.ok(p.x > x);
  assert.ok(p.stamina < 100);
  assert.ok(game.lean < 0);
  p.stability = 0.1;
  movePlayer(0.02);
  assert.equal(p.hp, 89);
  assert.equal(p.stamina, 0);
  assert.equal(a.hp, 95);
  assert.equal(b.hp, 91);
  assert.equal(game.run.damageNotices.length, 2);
});
test("An opening bunker door admits the player but keeps a pursuer outside", () => {
  const door = world.arch.doors[0],
    p = game.player;
  at({ ...world.stops[0], x: door.x - 0.76 });
  move(p, 0.2, 0);
  assert.equal(p.x, door.x - 0.76);
  doorStep(0.4);
  assert.equal(door.open, 1);
  for (let i = 0; i < 9; i++) move(p, 0.2, 0);
  assert.equal(world.zone[cell(p)], 1);
  const pursuer = { ...p };
  for (let i = 0; i < 9; i++) move(pursuer, -0.2, 0);
  assert.equal(world.zone[cell(pursuer)], 1);
  for (let i = 0; i < 9; i++) move(p, -0.2, 0);
  assert.equal(world.zone[cell(p)], 0);
});
test("Combat spends ammunition only outside, awards a kill and preserves layer identity", () => {
  const p = game.player;
  game.lockFire = 0;
  fireWeapon();
  assert.equal(p.ammo[0], 18);
  hurt(20, p);
  assert.equal(p.hp, 100);
  // Controlled firing lane in the generated station.
  world.zone[cell(p)] = 1;
  p.cd = 0;
  const enemies = world.enemies;
  enemies.length = 0;
  enemies.push({ x: p.x + 1.5, y: p.y, z: p.z, id: 0, size: 1, hp: 10 });
  fireWeapon();
  assert.equal(p.ammo[0], 17);
  assert.equal(enemies.length, 0);
  assert.equal(game.run.kills, 1);
  assert.equal(game.run.coins, 4);
  assert.equal(world.layers[1].enemies, enemies);
  world.objects.push({ kind: "loot", id: 0, ammo: 0, x: p.x, y: p.y, z: p.z });
  collectAmmo();
  assert.equal(p.ammo[0], 27);
  hurt(200, p);
  assert.equal(ui.mode, "dead");
  respawn();
  assert.equal(game.run.deaths, 1);
  assert.equal(ui.mode, "play");
  assert.equal(p.hp, 100);
  assert.ok(world.objects.some((o) => o.kind === "cache"));
});
test("Merchant proximity, discounted weapon, ammunition cap and medical payment", () => {
  assert.equal(atWarden(), false);
  at(world.objects.find((o) => o.kind === "warden"));
  assert.equal(atWarden(), true);
  assert.equal(offer(0).price, 41);
  transact(0);
  assert.equal(weaponItem(2), undefined);
  game.run.coins = 250;
  transact(0);
  assert.ok(weaponItem(2));
  assert.equal(game.player.gun, 2);
  assert.equal(game.run.coins, 209);
  transact(0);
  assert.equal(game.run.coins, 209);
  for (let i = 0; i < 5; i++) transact(1);
  assert.equal(game.player.ammo[2], 30);
  assert.equal(bag.equipment.filter((e) => e.slot === 2 && e.equip === "ammo").length, 1);
  const coins = game.run.coins;
  transact(3);
  assert.equal(game.run.coins, coins);
  game.player.hp = 50;
  transact(3);
  assert.equal(game.player.hp, 86);
  assert.equal(game.run.coins, coins - 82);
});
