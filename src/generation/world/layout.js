import { dist } from "../../shared/math.js";
import { shuffle } from "../../shared/random.js";
import { city } from "../../content/world/city.js";

// TinyKeep: scatter rectangles, separate, triangulate, MST, restore loops.
export function generateLayout(rand) {
  const permute = (a) => shuffle(a, rand);
  for (let attempt = 0; attempt < city.attempts; attempt++) {
    const normal = () => Math.sqrt(-2 * Math.log(Math.max(1e-9, rand()))) * Math.cos(6.283185 * rand());
    const rooms = Array.from({ length: city.rooms }, () => ({
      x: city.width / 2 + normal() * city.scatter,
      y: city.width / 2 + normal() * city.scatter,
      w: Math.max(5, Math.min(30, Math.round(12 + normal() * 6))),
      h: Math.max(5, Math.min(30, Math.round(12 + normal() * 6))),
    }));
    for (let t = 0; t < city.separationPasses; t++)
      for (let i = 0; i < rooms.length; i++)
        for (let j = i + 1; j < rooms.length; j++) {
          const a = rooms[i],
            b = rooms[j],
            dx = b.x - a.x,
            dy = b.y - a.y,
            ox = (a.w + b.w) / 2 + 2 - Math.abs(dx),
            oy = (a.h + b.h) / 2 + 2 - Math.abs(dy);
          if (ox > 0 && oy > 0) {
            if (ox < oy) {
              a.x -= Math.sign(dx || 1) * ox * 0.51;
              b.x += Math.sign(dx || 1) * ox * 0.51;
            } else {
              a.y -= Math.sign(dy || 1) * oy * 0.51;
              b.y += Math.sign(dy || 1) * oy * 0.51;
            }
          }
        }
    const valid = rooms
      .filter(
        (r) =>
          r.x - r.w / 2 > 4 &&
          r.x + r.w / 2 < city.width - 4 &&
          r.y - r.h / 2 > 4 &&
          r.y + r.h / 2 < city.width - 4,
      )
      .map((r) => ({ ...r, x: Math.floor(r.x) + 0.5, y: Math.floor(r.y) + 0.5 }));
    const main = valid.filter((r) => r.w >= 10 && r.h >= 10);
    if (main.length < city.minimumRooms) continue;
    const links = new Map();
    for (let i = 0; i < main.length; i++)
      for (let j = i + 1; j < main.length; j++)
        for (let k = j + 1; k < main.length; k++) {
          const a = main[i],
            b = main[j],
            c = main[k],
            d = 2 * (a.x * (b.y - c.y) + b.x * (c.y - a.y) + c.x * (a.y - b.y));
          if (Math.abs(d) < 1e-8) continue;
          const A = a.x * a.x + a.y * a.y,
            B = b.x * b.x + b.y * b.y,
            C = c.x * c.x + c.y * c.y,
            x = (A * (b.y - c.y) + B * (c.y - a.y) + C * (a.y - b.y)) / d,
            y = (A * (c.x - b.x) + B * (a.x - c.x) + C * (b.x - a.x)) / d,
            r = (x - a.x) ** 2 + (y - a.y) ** 2;
          if (
            main.some(
              (p, l) => l !== i && l !== j && l !== k && (p.x - x) ** 2 + (p.y - y) ** 2 < r - 1e-7,
            )
          )
            continue;
          for (const [u, v] of [
            [i, j],
            [i, k],
            [j, k],
          ])
            links.set(u + ":" + v, { u, v, d: dist(main[u], main[v]) });
        }
    const parent = main.map((_, i) => i),
      find = (i) => (parent[i] === i ? i : find(parent[i])),
      tree = [],
      extra = [];
    for (const e of [...links.values()].sort((a, b) => a.d - b.d)) {
      const u = find(e.u),
        v = find(e.v);
      if (u !== v) {
        parent[u] = v;
        tree.push(e);
      } else extra.push(e);
    }
    if (tree.length !== main.length - 1) continue;
    const edges = [...tree, ...permute(extra).slice(0, Math.ceil(extra.length * city.loopRatio))],
      adj = main.map(() => []);
    for (const { u, v } of edges) {
      adj[u].push(v);
      adj[v].push(u);
    }
    function distances(start) {
      const d = main.map(() => Infinity),
        q = [start];
      d[start] = 0;
      for (const u of q)
        for (const v of adj[u])
          if (d[v] === Infinity) {
            d[v] = d[u] + 1;
            q.push(v);
          }
      return d;
    }
    const ds = main.map((_, i) => distances(i));
    const ranked = main.map((_, i) => i).sort((a, b) => main[b].w * main[b].h - main[a].w * main[a].h);
    const largest = new Set(ranked.slice(0, Math.ceil(main.length * city.desertRatio)));

    for (let trial = 0; trial < city.selectionTrials; trial++) {
      const deserts = new Set(largest);
      const candidates = ranked.filter(
        (i) => !deserts.has(i) && adj[i].length >= 2 && main[i].w >= 12 && main[i].h >= 12,
      );
      const arenas = permute(candidates).slice(0, city.arenas.length);
      if (arenas.length < city.arenas.length) continue;
      const blocked = new Set(arenas);
      for (const i of arenas) for (const j of adj[i]) if (!blocked.has(j)) deserts.add(j);
      const shelters = [];
      for (const i of permute(main.map((_, i) => i).filter((i) => !blocked.has(i)))) {
        if (
          arenas.every((j) => dist(main[i], main[j]) >= city.clearance) &&
          shelters.every((j) => ds[i][j] >= city.graphGap && dist(main[i], main[j]) >= city.clearance)
        )
          shelters.push(i);
        if (shelters.length === city.stations) break;
      }
      if (shelters.length !== city.stations) continue;
      arenas.sort((a, b) => ds[shelters[0]][a] - ds[shelters[0]][b]);
      return { main, valid, edges, shelters, arenas, deserts };
    }
  }
  throw Error("TinyKeep room graph constraints unsatisfied");
}
