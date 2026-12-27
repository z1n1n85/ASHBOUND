import { register } from "../registry.js";

export const cargo = register(
  "cargo",
  [
    {
      id: "plasma",
      name: "Плазма",
      w: 2,
      h: 2,
      kg: 6,
      fragile: 1,
      rates: [115, 68],
      ports: [{ side: "right", color: "red" }],
      affinity: { requires: { red: 1 }, effect: "shield" },
    },
    {
      id: "filters",
      name: "Фильтры",
      w: 2,
      h: 1,
      kg: 5,
      rates: [60, 52],
      ports: [
        { side: "left", color: "red" },
        { side: "bottom", color: "blue" },
      ],
      affinity: { requires: { red: 1, blue: 1 }, effect: "shield" },
    },
    {
      id: "core",
      name: "Сердечник",
      w: 2,
      h: 2,
      kg: 14,
      rates: [150, 75],
      ports: [{ side: "bottom", color: "red" }],
      affinity: { requires: { red: 1 }, effect: "shield" },
    },
    {
      id: "battery",
      name: "Батарея",
      w: 2,
      h: 2,
      kg: 11,
      rates: [120, 69],
      ports: [{ side: "top", color: "blue" }],
      affinity: { requires: { blue: 1 }, effect: "shield" },
    },
    {
      id: "optics",
      name: "Оптика",
      w: 1,
      h: 2,
      kg: 4,
      fragile: 1,
      rates: [95, 62],
      ports: [{ side: "right", color: "blue" }],
      affinity: { requires: { blue: 1 }, effect: "shield" },
    },
    {
      id: "alloy",
      name: "Сплав",
      w: 2,
      h: 2,
      kg: 15,
      rates: [140, 75],
      ports: [{ side: "left", color: "red" }],
      affinity: { requires: { red: 1 }, effect: "shield" },
    },
    {
      id: "seeds",
      name: "Семена",
      w: 2,
      h: 1,
      kg: 3,
      rates: [50, 50],
      ports: [{ side: "top", color: "red" }],
      affinity: { requires: { red: 1 }, effect: "shield" },
    },
    {
      id: "isotopes",
      name: "Изотопы",
      w: 2,
      h: 2,
      kg: 9,
      fragile: 1,
      rates: [135, 73],
      ports: [
        { side: "left", color: "blue" },
        { side: "right", color: "red" },
      ],
      affinity: { requires: { blue: 1, red: 1 }, effect: "shield" },
    },
    {
      id: "rations",
      name: "Провизия",
      w: 2,
      h: 2,
      kg: 8,
      rates: [80, 57],
      ports: [{ side: "bottom", color: "blue" }],
      affinity: { requires: { blue: 1 }, effect: "shield" },
    },
    {
      id: "serum",
      name: "Сыворотка",
      w: 1,
      h: 2,
      kg: 4,
      fragile: 1,
      rates: [105, 65],
      ports: [{ side: "left", color: "blue" }],
      affinity: { requires: { blue: 1 }, effect: "shield" },
    },
    {
      id: "antenna",
      name: "Антенна",
      w: 2,
      h: 1,
      kg: 7,
      rates: [90, 60],
      ports: [
        { side: "top", color: "blue" },
        { side: "right", color: "red" },
      ],
      affinity: { requires: { blue: 1, red: 1 }, effect: "shield" },
    },
    {
      id: "radios",
      name: "Рации",
      w: 2,
      h: 1,
      kg: 5,
      rates: [70, 55],
      ports: [{ side: "bottom", color: "red" }],
      affinity: { requires: { red: 1 }, effect: "shield" },
    },
  ],
  (q) =>
    !!q.name &&
    [q.kg, q.w, q.h, ...q.rates].every((n) => Number.isInteger(n) && n > 0) &&
    q.rates.length === 2 &&
    q.ports.length > 0 &&
    q.ports.every(
      (p) => ["right", "left", "top", "bottom"].includes(p.side) && ["red", "blue"].includes(p.color),
    ),
);
// Name lookup is retained for existing manifests and tools.
const names = new Map(cargo.entries.map((q) => [q.name, q]));
export const cargoType = (q) => (q.contentId ? cargo.get(q.contentId) : names.get(q.name));
export const goods = cargo.entries.map((q) => [q.name, q.w, q.h, q.kg, q.fragile]);
export { clients } from "../stations/keepers.js";
