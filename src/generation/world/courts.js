import { courtArt, beacon } from "../artwork/monuments.js";
import { cell, N } from "../../features/world/grid.js";
import { dist } from "../../shared/math.js";
import { worldState as w } from "../../features/world/world.js";
import { shuffle } from "../../features/navigation/routes.js";

export function courts(B, nodes, level) {
  const excluded = [...B.sites, ...B.rooms, ...B.halls];
  const free = shuffle(
    nodes.filter((o) => w.zone[cell(o)] === 1 && excluded.every((q) => dist(o, q) > 6)),
  );
  B.courts = [];
  for (const [id, frames] of courtArt(level).entries()) {
    const o = free
      .sort(
        (a, b) =>
          Math.min(32, ...B.courts.map((s) => dist(s, b))) -
          Math.min(32, ...B.courts.map((s) => dist(s, a))),
      )
      .shift();
    if (!o) break;
    const item = { ...o, kind: "monument", id, frames, art: frames[0], size: [2.54, 1.76, 1.18][id] };
    B.courts.push(item);
    w.objects.push(item);
    for (let y = -3; y <= 3; y++)
      for (let x = -3; x <= 3; x++) {
        const n = cell(o) + x + y * N;
        w.walls[n] = w.wind[n] = 0;
        w.ground[n] = Math.max(Math.abs(x), Math.abs(y)) === 2 ? 1 : 0;
        if (Math.abs(x) === 3 && Math.abs(y) === 3) {
          w.objects.push({
            x: o.x + x * 0.84,
            y: o.y + y * 0.84,
            kind: "flora",
            art: beacon,
            size: 1.32,
          });
          w.walls[n] = 4;
          B.high[n] = 2.15;
        }
      }
  }
}
