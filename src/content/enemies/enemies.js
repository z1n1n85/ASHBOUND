import { register } from "../registry.js";

export const enemies = register(
  "enemy",
  [
    {
      id: "catcher",
      name: "ЛОВЕЦ",
      hp: 52,
      height: 0.9,
      speed: 1.15,
      period: 1.18,
      shot: 0,
      damage: 11,
      reach: 1.06,
      bounty: 4,
      machine: false,
    },
    {
      id: "sentinel",
      name: "ЧАСОВОЙ",
      hp: 42,
      height: 1.01,
      speed: 0.88,
      period: 2.25,
      shot: 3.65,
      damage: 11,
      reach: 9,
      bounty: 5,
      machine: true,
    },
    {
      id: "mutant",
      name: "МУТАНТ",
      hp: 115,
      height: 1.17,
      speed: 0.84,
      period: 1.55,
      shot: 0,
      damage: 19,
      reach: 1.16,
      level: 0,
      bounty: 7,
      machine: false,
    },
    {
      id: "giant",
      name: "ИСПОЛИН",
      hp: 330,
      height: 1.42,
      speed: 0.78,
      period: 1.73,
      shot: 3.1,
      damage: 26,
      reach: 9,
      bounty: 10,
      machine: true,
    },
    {
      id: "hound",
      name: "ГОНЧАЯ",
      hp: 32,
      height: 0.69,
      speed: 1.93,
      period: 0.74,
      shot: 0,
      damage: 7,
      reach: 0.93,
      bounty: 3,
      machine: false,
    },
    {
      id: "archer",
      name: "АРБАЛЕТЧИК",
      hp: 62,
      height: 1.1,
      speed: 0.69,
      period: 2.85,
      shot: 6.1,
      damage: 16,
      reach: 10.7,
      level: 2,
      bounty: 6,
      machine: false,
    },
    {
      id: "crab",
      name: "КРАБ",
      hp: 86,
      height: 0.84,
      speed: 1.04,
      period: 1.26,
      shot: 4.55,
      damage: 8,
      reach: 7.2,
      level: 0,
      bounty: 6,
      machine: true,
    },
    {
      id: "executioner",
      name: "ПАЛАЧ",
      hp: 154,
      height: 1.38,
      speed: 0.62,
      period: 2.18,
      shot: 0,
      damage: 28,
      reach: 1.57,
      level: 2,
      bounty: 9,
      machine: false,
    },
  ],
  (e) =>
    !!e.name &&
    [e.hp, e.speed, e.period, e.height, e.damage, e.reach, e.bounty].every((n) => n > 0) &&
    e.shot >= 0,
);
const species = enemies.entries;
export const bounty = species.map((e) => e.bounty);
// Часовой, Исполин, Краб и механический скакун Всадника.
export function mechanical(e) {
  return e.boss ? e.boss.z === 1 : !e.echo && species[e.id].machine;
}
export function weaponDamage(base, slot, enemy) {
  return slot === 2 && mechanical(enemy) ? base * 1.5 : base;
}
// Keep half points after scaling so the reduction is exact even for odd base hits.
export function enemyDamage(type, tier, projectile) {
  const scale = tier === 3 ? (projectile ? 1.18 : 1.32) : 1;
  return 1.5 * Math.round(type.damage * scale);
}
// Filter before sampling so exclusive enemies never cost another floor a spawn.
const enemyPools = [0, 1, 2].map((level) => {
  const local = (ids) =>
    ids.filter((id) => species[id].level === undefined || species[id].level === level);
  return {
    tiers: [
      [],
      local([0, 4, 1, 5, 0, 1, 4, 6]),
      local([2, 4, 5, 6, 0, 1, 7]),
      local([3, 7, 6, 2, 5, 4, 0, 1]),
    ],
    sentries: local([1, 5, 6]),
    reserve: local([0, 1, 4, 5, 6]),
  };
});

export { enemyPools, species };
