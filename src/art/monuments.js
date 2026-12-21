import { vigil, patina } from "./vigil.js";
import { wreck } from "./wreck.js";
import { pool } from "./pool.js";
import { art, steel } from "./drawing.js";
const cyan = "#76c1cd",
  shade = "#292833",
  ivory = "#eee6cd";
const lamp = art(12, 48, (b, p, k) => {
  k(1, 38, 10, 10, steel);
  k(3, 10, 6, 31, shade);
  k(0, 4, 12, 13, steel);
  b(4, 6, 4, 8, cyan);
  b(5, 1, 2, 9, ivory);
});
export const beacon = lamp;
const statues = [];
let fountain, remains;
export function prepareMonuments(extract) {
  const demon = extract(3, 7, 2, 320),
    hood = extract(3, 1, 2, 320),
    tank = extract(0, 3, 2, 320);
  const armor = extract(0, 2, 2, 320);
  const faces = [
    [demon, 0.383, 0, 0.395, 0.305],
    [hood, 0.244, 0, 0.422, 0.26],
    [tank, 0.37, 0.118, 0.26, 0.33],
  ];
  for (const [level, crop] of faces.entries())
    statues[level] = [vigil(level, patina(...crop, level), patina(armor, 0.66, 0.01, 0.34, 0.29, level))];
  fountain = Array.from({ length: 8 }, (_, frame) => pool(frame));
  remains = [wreck()];
}

export function courtArt(level) {
  return [statues[level], fountain, remains];
}
