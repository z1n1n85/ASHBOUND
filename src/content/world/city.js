import { enemies } from "../enemies/enemies.js";

export const city = Object.freeze({
  width: 160,
  blocks: 19,
  rooms: 65,
  attempts: 100,
  separationPasses: 100,
  selectionTrials: 500,
  minimumRooms: 20,
  scatter: 18,
  loopRatio: 0.2,
  desertRatio: 0.15,
  stations: 5,
  arenas: [2, 3, 3, 3, 2, 2],
  clearance: 30,
  graphGap: 4,
  streetPacks: 14,
  arenaPopulation: { 2: 8, 3: 12 },
  population: ["catcher", "sentinel", "mutant", "hound", "archer", "crab", "executioner"].map(
    (id) => enemies.get(id).slot,
  ),
});
