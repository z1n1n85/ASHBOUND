export const bounty = [4, 5, 7, 10, 3, 6, 6, 9];
// Часовой, Исполин, Краб и механический скакун Всадника.
export function mechanical(e) {
  return e.boss ? e.boss.z === 1 : !e.echo && [1, 3, 6].includes(e.id);
}
export function weaponDamage(base, slot, enemy) {
  return slot === 2 && mechanical(enemy) ? base * 1.5 : base;
}
// Keep half points after scaling so the reduction is exact even for odd base hits.
export function enemyDamage(type, tier, projectile) {
  const scale = tier === 3 ? (projectile ? 1.18 : 1.32) : 1;
  return 1.5 * Math.round(type.damage * scale);
}
const species = [
  // The optional last field restricts the species to a layer (0 crypt, 1 outpost, 2 heights).
  ["ЛОВЕЦ", 52, 0.9, 1.15, 1.18, 0, 11, 1.06],
  ["ЧАСОВОЙ", 42, 1.01, 0.88, 2.25, 3.65, 11, 9],
  ["МУТАНТ", 115, 1.17, 0.84, 1.55, 0, 19, 1.16, 0],
  ["ИСПОЛИН", 330, 1.42, 0.78, 1.73, 3.1, 26, 9],
  ["ГОНЧАЯ", 32, 0.69, 1.93, 0.74, 0, 7, 0.93],
  ["АРБАЛЕТЧИК", 62, 1.1, 0.69, 2.85, 6.1, 16, 10.7, 2],
  ["КРАБ", 86, 0.84, 1.04, 1.26, 4.55, 8, 7.2, 0],
  ["ПАЛАЧ", 154, 1.38, 0.62, 2.18, 0, 28, 1.57, 2],
].map(([name, hp, height, speed, period, shot, damage, reach, level]) => ({
  name,
  hp,
  height,
  speed,
  period,
  shot,
  damage,
  reach,
  level,
}));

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
