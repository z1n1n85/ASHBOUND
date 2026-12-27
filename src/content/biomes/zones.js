import { register } from "../registry.js";

const zones = ["УБЕЖИЩЕ", "ДИКИЕ ЗЕМЛИ", "ПОГРАНИЧЬЕ", "ТЁМНАЯ ЗОНА"],
  zoneCol = ["#92ae8a", "#d4cabb", "#eacf9b", "#da6440"],
  tiles = ["#425348", "#364257", "#80664d", "#74342b"];

const floors = ["−36 м  СКЛЕП", "0 м  ЗАСТАВА", "+48 м  ЗУБЦЫ"];

export { floors, tiles, zoneCol, zones };

export const biomes = register(
  "biome",
  [
    {
      id: "crypt",
      name: "Затонувший склеп",
      sky: ["#12151d", "#283240", "#465763", "#8b9082"],
      fog: [73, 83, 89],
      trim: "#3d5058",
      wall: "#445059",
      lamp: "#879b87",
    },
    {
      id: "wasteland",
      name: "Пустошь",
      sky: ["#12151d", "#1c293a", "#394962", "#8294a2"],
      fog: [67, 79, 103],
      trim: "#364257",
      wall: "#48556a",
      lamp: "#78a6af",
    },
    {
      id: "heights",
      name: "Зубцы пепла",
      sky: ["#12151d", "#342d2e", "#603933", "#a28661"],
      fog: [98, 69, 63],
      trim: "#60433d",
      wall: "#493e39",
      lamp: "#b98a60",
    },
  ],
  (b) => !!b.name && b.fog.length === 3 && b.sky.length > 1,
);
export const themes = biomes.entries;
