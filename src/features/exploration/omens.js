export const omens = {
  eclipse: ["ЗАТМЕНИЕ", "Твари видят дальше и бьют чаще", 24],
  ash: ["ПЕПЕЛЬНАЯ БУРЯ", "Держите равновесие", 18],
  hush: ["ЧАС ТИШИНЫ", "Твари замерли", 10],
  grace: ["ПОПУТНЫЙ ВЕТЕР", "Бег не отнимает сил", 22],
};
export function stepOmen(run, dt, outside, random) {
  if (!outside) {
    run.omen = null;
    return;
  }
  if (run.omen) {
    if ((run.duration -= dt) <= 0) run.omen = null;
    return;
  }
  run.calm ??= 25 + random() * 18;
  if ((run.calm -= dt) > 0) return;
  const deck = Object.keys(omens).filter((k) => k !== run.previous);
  run.omen = run.previous = deck[Math.floor(random() * deck.length)];
  run.duration = omens[run.omen][2];
  run.calm = 43 + random() * 37;
  return omens[run.omen][1];
}
