import { goods } from "../data/freight.js";
import { rng } from "../engine/random.js";

// The same offer survives reopening the link; previews never advance combat RNG.
export function contracts(seed, sequence, from, stops, served = new Set([0]), pending = []) {
  const destinations = stops.filter((s) => s.id !== from.id);
  const random = rng(seed + sequence * 7879 + from.id * 1733 + 331);
  const draw = (pool) => pool.splice(Math.floor(random() * pool.length), 1)[0];
  // Prefer new destinations without reserving them exclusively for one job.
  if (sequence) {
    for (let i = destinations.length - 1; i > 0; i--) {
      const j = Math.floor(random() * (i + 1));
      [destinations[i], destinations[j]] = [destinations[j], destinations[i]];
    }
    const priority = (s) => Number(served.has(s.id)) + 2 * Number(pending.some((q) => q.to === s.id));
    destinations.sort((a, b) => priority(a) - priority(b));
  }
  const options = [];
  for (const count of [1, 2]) {
    if (destinations.length < count) break;
    const pool = goods.slice(),
      parcels = [];
    let area = 0,
      mass = 0;
    const light = count === 1 && pending.length > 0;
    const total = light ? 1 : count + 1;
    while (parcels.length < total && pool.length) {
      const heavy = !light && !parcels.length && draw(pool.filter((row) => row[3] >= 10));
      const [name, w, h, kg, fragile] = heavy ? pool.splice(pool.indexOf(heavy), 1)[0] : draw(pool);
      if (light && (w * h > 4 || kg > 7)) continue;
      if (area + w * h > 16 || mass + kg > 33) continue;
      area += w * h;
      mass += kg;
      parcels.push({
        name,
        w,
        h,
        kg,
        fragile,
        hp: 100,
        x: 0,
        y: 0,
        right: true,
        to: destinations[parcels.length % count].id,
      });
    }
    if (parcels.length === total) {
      // Remember the agreed rate even when the player delivers the other stop first.
      for (const q of parcels) q.shared = parcels.some((other) => other !== q && other.to === q.to);
      options.push({ targets: destinations.slice(0, count), parcels, mass });
    }
  }
  return options;
}
