import { courtArt } from "../generation/artwork/monuments.js";
import { cartograph } from "../generation/artwork/cartograph.js";
import { knightIcons } from "../generation/artwork/knights.js";
import { housing } from "../generation/artwork/terminals.js";
import { heavens } from "../generation/artwork/world.js";
import { themes } from "../content/biomes/zones.js";
import { playState } from "../features/player/play.js";
import { sceneState } from "../features/world/scene.js";
import { worldState } from "../features/world/world.js";
import { resumeStream } from "../shared/random.js";

export function installWorld({ layers, stops, random }) {
  worldState.layers = layers;
  worldState.stops = stops;
  resumeStream(random);
  for (const o of layers[1].objects) {
    if (o.kind === "terminal") o.art = housing();
    if (o.kind === "monument") {
      o.frames = courtArt(1)[o.id];
      o.art = o.frames[0];
    }
    if (o.kind === "cartograph") o.frames = cartograph;
    if (o.kind === "warden") o.art = knightIcons[o.figure];
  }
  setLevel(1);
}
export function setLevel(z) {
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
