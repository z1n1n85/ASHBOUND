import { cargoType } from "../../content/items/freight.js";

export const penalized = (q) => q.hp < 50;
export function fee(q) {
  const value = q.heart != null ? 150 : cargoType(q).rates[q.shared ? 1 : 0];
  if (penalized(q)) return -Math.ceil((value * (100 - q.hp)) / 100);
  return Math.max(q.shared ? 25 : 50, Math.round((value * q.hp) / 100));
}
export function payment(items, balance) {
  return Math.max(
    -balance,
    items.reduce((sum, q) => sum + fee(q), 0),
  );
}
export function credits(n) {
  return (n > 0 ? "+" : "") + n + " КР";
}

// A terminal settles all carried parcels for its address in one transaction.
export function deliveries(items, stops, balance) {
  const groups = [];
  for (const station of stops) {
    const cargo = items.filter((q) => !q.equip && q.to === station.id);
    if (cargo.length) groups.push({ station, cargo, amount: payment(cargo, balance) });
  }
  return groups;
}
