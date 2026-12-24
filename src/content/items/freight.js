const clients = [
  "Маяк",
  "Лазарет",
  "Шлюз",
  "Обсерватория",
  "Ковчег",
  "Карьер",
  "Форпост",
  "Колодец",
  "Обитель",
  "Кузня",
  "Бункер",
  "Цитадель",
  "Пристань",
  "Перевал",
  "Турбина",
  "Кратер",
  "Шахта",
  "Радар",
];
const goods = [
  ["Плазма", 2, 2, 6, 1],
  ["Фильтры", 2, 1, 5],
  ["Сердечник", 2, 2, 14],
  ["Батарея", 2, 2, 11],
  ["Оптика", 1, 2, 4, 1],
  ["Сплав", 2, 2, 15],
  ["Семена", 2, 1, 3],
  ["Изотопы", 2, 2, 9, 1],
  ["Провизия", 2, 2, 8],
  ["Сыворотка", 1, 2, 4, 1],
  ["Антенна", 2, 1, 7],
  ["Рации", 2, 1, 5],
];

export { clients, goods };

// Every backpack cargo has at least one port; some require multiple links.
const link = (side, color) => ({side, color});
const shield = (requires) => ({requires, effect:'shield'});
export const affinities = {
  'Плазма': { ports: [link('right','red')], affinity:shield({red:1}) },
  'Фильтры': { ports: [link('left','red'),link('bottom','blue')], affinity:shield({red:1,blue:1}) },
  'Сердечник': { ports: [link('bottom','red')], affinity:shield({red:1}) },
  'Батарея': { ports: [link('top','blue')], affinity:shield({blue:1}) },
  'Оптика': { ports: [link('right','blue')], affinity:shield({blue:1}) },
  'Сплав': { ports: [link('left','red')], affinity:shield({red:1}) },
  'Семена': { ports: [link('top','red')], affinity:shield({red:1}) },
  'Изотопы': { ports: [link('left','blue'),link('right','red')], affinity:shield({blue:1,red:1}) },
  'Провизия': { ports: [link('bottom','blue')], affinity:shield({blue:1}) },
  'Сыворотка': { ports: [link('left','blue')], affinity:shield({blue:1}) },
  'Антенна': { ports: [link('top','blue'),link('right','red')], affinity:shield({blue:1,red:1}) },
  'Рации': { ports: [link('bottom','red')], affinity:shield({red:1}) },
};
