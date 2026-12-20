import { goods } from "../data/freight.js";
import { rng } from "../engine/random.js";

// The same offer survives reopening the link; previews never advance combat RNG.
export function contracts(seed, leg, from, stops) {
  const destinations = stops.slice(leg + 1).filter((s) => s !== from);
  if (!destinations.length) return [];
  const random = rng(seed + leg * 7879 + from.id * 1733 + 331);
  const draw = (pool) => pool.splice(Math.floor(random() * pool.length), 1)[0];
  // Keep the first single run on the outpost. Later issuers have different routes.
  if (leg > 0) destinations.unshift(draw(destinations));
  const options = [];
  for (const count of [1, 2]) {
    if (destinations.length < count) break;
    const pool = goods.slice(),
      parcels = [];
    let area = 0,
      mass = 0;
    while (parcels.length < count + 1 && pool.length) {
      const heavy = !parcels.length && draw(pool.filter((row) => row[3] >= 10));
      const [name, w, h, kg, fragile] = heavy ? pool.splice(pool.indexOf(heavy), 1)[0] : draw(pool);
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
        to: leg + 1 + (parcels.length % count),
      });
    }
    if (parcels.length === count + 1) {
      // Remember the agreed rate even when the player delivers the other stop first.
      for (const q of parcels) q.shared = parcels.some((other) => other !== q && other.to === q.to);
      options.push({ targets: destinations.slice(0, count), parcels, mass });
    }
  }
  return options;
}
