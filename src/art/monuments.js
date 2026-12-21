import { vigil } from "./vigil.js";
import { wreck } from "./wreck.js";
import { pool } from "./pool.js";
import { art, steel } from "./drawing.js";
const cyan = "#76c1cd", shade = "#292833", ivory = "#eee6cd";
const lamp = art(12, 48, (b, p, k) => {
  k(1, 38, 10, 10, steel);
  k(3, 10, 6, 31, shade);
  k(0, 4, 12, 13, steel);
  b(4, 6, 4, 8, cyan);
  b(5, 1, 2, 9, ivory);
});
export const monuments = [], beacon = lamp;
export function prepareMonuments() {
  monuments[0] = [vigil()];
  monuments[1] = Array.from({ length: 8 }, (_, frame) => pool(frame));
  monuments[2] = [wreck()];
}
