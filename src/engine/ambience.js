// The audio clock runs independently of the frame rate and pauses when the context is suspended.
const cycle = [0, 2, 3, 4];
export const stepSeconds = [0.25, 0.125, 0.3125, 0.375, 0.28125];
export function musicId(enabled, combat, elapsed) {
  if (!enabled) return -1;
  return combat ? 1 : cycle[Math.floor(elapsed / 180) % cycle.length];
}
// Each section spans 16 beats. Notes decay into the following section, including across the loop seam.
export function ambience(id, bar, t, note, drum) {
  if (id === 2) {
    // Затопленная звонница
    const root = [36, 32, 39, 34, 36, 32, 29, 31][bar];
    note(t, root, 24, 0.128, 0, 0.7);
    note(t + 3, root + 19, 19, 0.062, 1, 0.95);
    const bell = [67, 63, 70, 65, 60, 63, 68, 62][bar];
    for (const [delay, pitch] of [
      [0, bell],
      [7, bell - 5],
      [10, bell - 7],
    ]) {
      note(t + delay, pitch, 14, 0.082, 3, 0.009);
      note(t + delay + 0.09, pitch + 12.09, 6, 0.019, 1, 0.016);
    }
    if (bar % 2) note(t + 11, 55, 13, 0.04, 0, 1.2);
  } else if (id === 3) {
    // Пустой хор
    const bass = [33, 33, 29, 28, 33, 34, 30, 28][bar],
      chant = [57, 60, 59, 56, 52, 53, 54, 52][bar];
    note(t, bass, 27, 0.119, 0, 0.9);
    note(t + 1, bass + 12.08, 23, 0.046, 1, 1.3);
    note(t, chant, 21, 0.07, 0, 1.6);
    note(t + 5, chant - 7.12, 18, 0.05, 2, 1.45);
    note(t + 10, chant + (bar % 2 ? 1 : -2), 13, 0.043, 0, 0.95);
    if (bar % 2 === 0) note(t + 3, 76, 15, 0.035, 3, 0.03);
  } else {
    // Под плитами
    const root = [30, 30, 31, 30, 27, 30, 31, 25][bar];
    note(t, root, 24, 0.112, 0, 0.45);
    note(t + 1, root + 6, 18, 0.049, 1, 0.75);
    for (const i of [0, 8]) {
      drum(t + i, 0);
      note(t + i + 1.25, root + 12, 2.4, 0.109, 0, 0.017);
    }
    note(t + 4, [61, 60, 55, 54, 57, 54, 49, 48][bar], 16, 0.052, 2, 0.81);
    if (bar % 2) note(t + 11, root + 25, 8, 0.073, 3, 0.015);
  }
}
