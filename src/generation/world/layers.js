import { addEnemy, appoint } from "../../features/enemies/bestiary.js";
import { windBands } from "../../features/world/wind.js";
import { stations } from "../../content/stations/keepers.js";
import { N } from "../../features/world/grid.js";
import { measureRoutes } from "../../features/navigation/distances.js";
import { requestHearts } from "../../features/contracts/hearts.js";
import { createSupply, ammoType } from "../../features/exploration/supplies.js";
import { rng, shuffle } from "../../shared/random.js";
import { generateLayout } from "./layout.js";
import { buildWasteland } from "./wasteland.js";
import { makeMap, streetNodes } from "./map.js";
import { junctions } from "./junctions.js";
import { city } from "../../content/world/city.js";
import { monuments } from "../../content/props/monuments.js";

export function makeLayers(seed) {
  const layoutRandom = rng(seed),
    layout = generateLayout(layoutRandom);
  const addresses = layout.shelters.map((i) => ({ ...layout.main[i] }));
  let names = shuffle([...stations.entries], layoutRandom),
    ids = shuffle(
      Array.from({ length: city.stations }, (_, i) => i + 1),
      layoutRandom,
    );
  const stops = addresses.map((o, i) => ({
    ...o,
    id: i,
    name: names[i].title,
    contentId: names[i].id,
    level: 1,
    kind: "terminal",
    size: 1.09,
    mapId: ids[i],
  }));
  requestHearts(stops, seed);
  const random = rng(seed + 2203),
    layer = makeMap();
  layer.objects.push(...stops);
  layer.arch = buildWasteland(layer, layout, streetNodes(), stops, random, {
    addEnemy: (o, id) => addEnemy(o, id, layer, random),
    appoint: (z, B, e) => appoint(layer, z, B, e),
    supply: (o, id) => layer.objects.push(createSupply(o, id, random)),
    ammoType,
  });
  for (const o of layer.arch.pointsOfInterest ?? [])
    layer.objects.push({
      ...o,
      kind: "monument",
      contentId: monuments.entries[o.id].id,
      size: monuments.entries[o.id].size,
    });
  layer.arch.windBands = windBands(layer.wind, layer.walls, N);
  for (let room of layer.arch.rooms)
    if (room.type === 1) {
      let dir = room.doors[0]?.d || 1;
      let dx = dir % N,
        dy = Math.trunc(dir / N);
      // Opposite the warden, clear of the centre station and all four doors.
      layer.objects.push({
        kind: "cartograph",
        x: room.x - 2 * dx + 2 * dy,
        y: room.y - 2 * dy - 2 * dx,
        size: 0.8,
      });
      layer.objects.push({
        kind: "warden",
        figure: room.id % 3,
        rightX: -dy,
        rightY: dx,
        x: room.x + 2.01 * dx - 0.92 * dy,
        y: room.y + 2.01 * dy + 0.92 * dx,
        size: 1.04,
      });
    }
  for (const o of layer.objects) o.z = layer.arch.terrain?.[Math.floor(o.x) + N * Math.floor(o.y)] || 0;
  junctions(layer.arch, layer);
  const layers = [];
  layers[1] = layer;
  measureRoutes({ layers, stops });
  return { layers, stops, random };
}
