// Full value when delivered alone, then the share when two crates travel to one address.
const rates = {
  Плазма: [115, 68],
  Фильтры: [60, 52],
  Сердечник: [150, 75],
  Батарея: [120, 69],
  Оптика: [95, 62],
  Сплав: [140, 75],
  Семена: [50, 50],
  Изотопы: [135, 73],
  Провизия: [80, 57],
  Сыворотка: [105, 65],
  Антенна: [90, 60],
  Рации: [70, 55],
};
export function fee(q) {
  const value = q.heart != null ? 150 : rates[q.name][q.shared ? 1 : 0];
  if (q.hp < 50) return -Math.ceil((value * (100 - q.hp)) / 100);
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
    const cargo = items.filter(q => !q.equip && q.to === station.id);
    if (cargo.length) groups.push({ station, cargo, amount: payment(cargo, balance) });
  }
  return groups;
}
