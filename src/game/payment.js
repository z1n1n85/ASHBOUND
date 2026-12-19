const rates = {
  Плазма: 24,
  Фильтры: 12,
  Сердечник: 34,
  Батарея: 25,
  Оптика: 20,
  Сплав: 30,
  Семена: 10,
  Изотопы: 28,
  Провизия: 16,
  Сыворотка: 22,
  Антенна: 18,
  Рации: 15,
};
export function fee(q) {
  const value = rates[q.name];
  return q.hp < 50 ? -Math.ceil((value * (100 - q.hp)) / 100) : Math.round((value * q.hp) / 100);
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
