import { windBands } from "../engine/wind.js";
import { cartograph } from "../art/cartograph.js";
import { knightIcons } from "../art/knights.js";
import { housing } from "../art/terminals.js";
import { gateArt } from "../art/objects.js";
import { consoleArt } from "../art/travel.js";
import { heavens, themes } from "../art/world.js";
import { clients } from "../data/freight.js";
import { N, blocks } from "../engine/grid.js";
import { dist, floor, min } from "../engine/math.js";
import { rand, reseed, ri } from "../engine/random.js";
import { buildArchitecture } from "./architecture.js";
import { makeMap } from "./map.js";
import { shuffle } from "./routes.js";
import { playState } from "../state/play.js";
import { sceneState } from "../state/scene.js";
import { worldState } from "../state/world.js";

import { measureRoutes } from "./distances.js";
import { requestHearts } from "./hearts.js";

function site(o, id) {
  return {
    x: o.x,
    y: o.y,
    kind: ["gear", "cliff", "lift"][id],
    name: ["Альпкомплект", "Скала", "Подъёмник"][id],
    size: [0.62, 1.5, 1.14][id],
    art: gateArt[id],
  };
}
function makeLayers() {
  worldState.layers = [];
  worldState.hasGear = worldState.anchored = false;
  reseed(playState.run.seed);
  let nodes = Array.from({ length: blocks ** 2 }, (_, i) => ({
    x: 4.5 + 8 * (i % blocks),
    y: 4.5 + 8 * floor(i / blocks),
  }));
  // Place all five addresses in a shared projection so separate floors also use distant regions.
  let corners = shuffle(
    [0, blocks - 1, blocks * (blocks - 1), blocks ** 2 - 1].map(
      (i) => nodes[i + (i % blocks ? -1 : 1) * ri(2) + (i >= blocks ? -blocks : blocks) * ri(2)],
    ),
  );
  let addresses = corners.slice();
  function farFrom(blocked, score) {
    let pool = nodes.filter((o) => blocked.every((s) => dist(o, s) > 6));
    return pool.map((n) => ({ n, value: score(n) + rand() * 3 })).sort((a, b) => b.value - a.value)[0].n;
  }
  let middle = farFrom(corners, (n) => min(...corners.map((q) => dist(q, n))));
  addresses.splice(2, 0, middle);
  let names = shuffle([...clients]),
    ids = shuffle([1, 2, 3, 4, 5]);
  worldState.stops = addresses.map((o, i) => ({
    ...o,
    id: i,
    name: names[i],
    level: [1, 1, 2, 1, 0][i],
    kind: "terminal",
    size: 1.09,
    art: housing(),
    mapId: ids[i],
  }));
  requestHearts(worldState.stops, playState.run.seed);
  let distant = (blocked, end) =>
    farFrom(blocked, (n) => min(...blocked.map((q) => dist(n, q))) + 0.66 * dist(n, end));
  let groundSites = [worldState.stops[0], worldState.stops[1], worldState.stops[3]];
  worldState.cliff = site(distant(groundSites, worldState.stops[2]), 1);
  worldState.lift = site(distant([...groundSites, worldState.cliff], worldState.stops[4]), 2);
  worldState.lift.art = consoleArt;
  worldState.lift.size = 0.84;
  worldState.gear = site(
    distant([...groundSites, worldState.cliff, worldState.lift], worldState.cliff),
    0,
  );
  for (let z of [1, 2, 0]) {
    reseed(playState.run.seed + z * 2203);
    let cells = makeMap(),
      sites = worldState.stops.filter((s) => s.level === z);
    if (z === 1) sites.push(worldState.cliff, worldState.lift, worldState.gear);
    else sites.push(z === 2 ? worldState.cliff : worldState.lift);
    let roads =
      z === 1
        ? [
            [worldState.stops[0], worldState.stops[1]],
            [worldState.stops[0], worldState.gear],
            [worldState.gear, worldState.cliff],
            [worldState.stops[3], worldState.lift],
            [worldState.cliff, worldState.stops[3]],
          ]
        : [[sites[0], sites[1]]];
    worldState.objects.push(...sites);
    worldState.arch = buildArchitecture(z, cells, sites, roads);
    worldState.arch.windBands = windBands(worldState.wind, worldState.walls, N);
    for (let room of worldState.arch.rooms)
      if (room.type === 1) {
        let dir = room.doors[0]?.d || 1;
        let dx = dir % N,
          dy = Math.trunc(dir / N);
        // Opposite the warden, clear of the centre station and all four doors.
        worldState.objects.push({
          kind: "cartograph",
          x: room.x - 2 * dx + 2 * dy,
          y: room.y - 2 * dy - 2 * dx,
          frames: cartograph,
          size: 0.8,
        });
        worldState.objects.push({
          kind: "warden",
          figure: z,
          rightX: -dy,
          rightY: dx,
          x: room.x + 2.01 * dx - 0.92 * dy,
          y: room.y + 2.01 * dy + 0.92 * dx,
          art: knightIcons[z],
          size: 1.04,
        });
      }
    worldState.layers[z] = {
      walls: worldState.walls,
      ground: worldState.ground,
      zone: worldState.zone,
      wind: worldState.wind,
      enemies: worldState.enemies,
      objects: worldState.objects,
      arch: worldState.arch,
    };
  }
  measureRoutes(worldState);
  setLevel(1);
}
function setLevel(z) {
  sceneState.mapHeading = null;
  worldState.level = z;
  sceneState.skyData = heavens[z];
  sceneState.fog = themes[z].fog;
  ({
    walls: worldState.walls,
    ground: worldState.ground,
    zone: worldState.zone,
    wind: worldState.wind,
    enemies: worldState.enemies,
    objects: worldState.objects,
    arch: worldState.arch,
  } = worldState.layers[z]);
  playState.fall = playState.aim = 0;
  if (playState.player) playState.player.z = 0;
  worldState.nav = null;
  worldState.navAge = 0;
  sceneState.hitDirs = [];
  worldState.shots = [];
  worldState.particles = [];
}

export { makeLayers, setLevel };
