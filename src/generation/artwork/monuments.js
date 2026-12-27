import { monumentImages } from "./load.js";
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
export function courtArt() {
  return monumentImages.map((image) => [image]);
}
