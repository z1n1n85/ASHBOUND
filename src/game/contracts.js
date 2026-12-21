import { goods } from "../data/freight.js";
import { rng } from "../engine/random.js";

function parcel([name, w, h, kg, fragile], to) {
  return { name, w, h, kg, fragile, hp: 100, x: 0, y: 0, right: true, to };
}

// Station-local randomness keeps the manifest stable across visits and cancellations.
export function contracts(seed, from, stops) {
  if (from.issued) return [];
  const random = rng(seed + from.id * 1733 + 331);
  const draw = (pool) => pool.splice(Math.floor(random() * pool.length), 1)[0];
  const destinations = stops.filter((s) => from.routes.includes(s.id));
  if (!destinations.length) return [];
  const targets = [draw(destinations)];
  if (destinations.length && random() < 0.5) targets.push(draw(destinations));
  const stock = goods.slice();
  const parcels = targets.map((s) => parcel(draw(stock), s.id));
  const mass = parcels.reduce((sum, q) => sum + q.kg, 0);
  return [{ targets, parcels, mass }];
}
