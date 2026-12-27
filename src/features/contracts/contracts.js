import { cargo } from "../../content/items/freight.js";
import { rng } from "../../shared/random.js";

function parcel({ id: contentId, name, w, h, kg, fragile, ports, affinity }, to) {
  return { contentId, ports, affinity, name, w, h, kg, fragile, hp: 100, x: 0, y: 0, right: true, to };
}

// Station-local randomness keeps the manifest stable across visits and cancellations.
export function contracts(seed, from, stops) {
  if (from.returns?.length) {
    const q = from.returns[0];
    return [{ returning: true, targets: [stops[q.to]], parcels: [q], mass: q.kg }];
  }
  if (from.issued) return [];
  const random = rng(seed + from.id * 1733 + 331);
  const draw = (pool) => pool.splice(Math.floor(random() * pool.length), 1)[0];
  const destinations = stops.filter((s) => from.routes.includes(s.id));
  if (!destinations.length) return [];
  // Reserve one round trip per run. Both legs must avoid the nearest station.
  const possible = stops.filter((s) => s.routes.some((id) => stops[id].routes.includes(s.id)));
  const roundTrip = from === possible[seed % possible.length];
  const targets = [
    draw(roundTrip ? destinations.filter((s) => s.routes.includes(from.id)) : destinations),
  ];
  if (!roundTrip && destinations.length && random() < 0.5) targets.push(draw(destinations));
  const stock = cargo.entries.slice();
  const parcels = targets.map((s) => parcel(draw(stock), s.id));
  if (roundTrip) {
    const reply = draw(stock.filter((row) => row.w * row.h <= 2));
    parcels[0].reply = parcel(reply, from.id);
  }
  const mass = parcels.reduce((sum, q) => sum + q.kg, 0);
  return [{ targets, parcels, mass }];
}
