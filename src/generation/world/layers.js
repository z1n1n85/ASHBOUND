import { addEnemy } from "../../features/enemies/bestiary.js";
import { appoint } from "../../features/enemies/sovereigns.js";
import { supply, ammoType } from "../../features/combat/weapons.js";
import { windBands } from "../../features/world/wind.js";
import { cartograph } from "../artwork/cartograph.js";
import { knightIcons } from "../artwork/knights.js";
import { housing } from "../artwork/terminals.js";
import { heavens, themes } from "../artwork/world.js";
import { clients } from "../../content/items/freight.js";
import { N, blocks } from "../../features/world/grid.js";
import { dist, floor, min } from "../../shared/math.js";
import { rand, reseed, ri } from "../../shared/random.js";
import { buildWasteland } from "./wasteland.js";
import { makeMap } from "./map.js";
import { shuffle } from "../../features/navigation/routes.js";
import { playState } from "../../features/player/play.js";
import { sceneState } from "../../features/world/scene.js";
import { worldState } from "../../features/world/world.js";

import { measureRoutes } from "../../features/navigation/distances.js";
import { requestHearts } from "../../features/contracts/hearts.js";

function makeLayers() {
  worldState.layers = [];
  reseed(playState.run.seed);
  let nodes = Array.from({ length: blocks ** 2 }, (_, i) => ({
    x: 4.5 + 8 * (i % blocks),
    y: 4.5 + 8 * floor(i / blocks),
  }));
  // Spread five addresses across the same wasteland.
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
    level: 1,
    kind: "terminal",
    size: 1.09,
    art: housing(),
    mapId: ids[i],
  }));
  requestHearts(worldState.stops, playState.run.seed);
  for (let z of [1]) {
    reseed(playState.run.seed + z * 2203);
    makeMap();
    const sites = worldState.stops;
    worldState.objects.push(...sites);
    worldState.arch = buildWasteland(nodes, sites, {addEnemy, appoint, supply, ammoType});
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
          figure: room.id % 3,
          rightX: -dy,
          rightY: dx,
          x: room.x + 2.01 * dx - 0.92 * dy,
          y: room.y + 2.01 * dy + 0.92 * dx,
          art: knightIcons[room.id % 3],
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
