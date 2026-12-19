const species = [
  // Name, base health, height, speed, attack interval, projectile speed, damage, reach
  ["ЛОВЕЦ", 52, 0.9, 1.15, 1.18, 0, 11, 1.06],
  ["ЧАСОВОЙ", 42, 1.01, 0.88, 2.25, 3.65, 11, 9],
  ["МУТАНТ", 115, 1.17, 0.84, 1.55, 0, 19, 1.16],
  ["ИСПОЛИН", 330, 1.42, 0.78, 1.73, 3.1, 26, 9],
  ["ГОНЧАЯ", 32, 0.69, 1.93, 0.74, 0, 7, 0.93],
  ["АРБАЛЕТЧИК", 62, 1.1, 0.69, 2.85, 6.1, 16, 10.7],
  ["КРАБ", 86, 0.84, 1.04, 1.26, 4.55, 8, 7.2],
  ["ПАЛАЧ", 154, 1.38, 0.62, 2.18, 0, 28, 1.57],
].map(([name, hp, height, speed, period, shot, damage, reach]) => ({
  name,
  hp,
  height,
  speed,
  period,
  shot,
  damage,
  reach,
}));

export { species };
