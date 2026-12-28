import { stations } from "../../content/stations/keepers.js";
import { canvas } from "../../engine/rendering/canvas.js";
import { sceneState } from "../../features/world/scene.js";
import { sealOf } from "./seals.js";

const crests = new Map();
function crest(site) {
  if (!crests.has(site.mapId)) {
    const c = canvas(64, 64).getContext("2d");
    const wall = c.createImageData(64, 64);
    new Uint32Array(wall.data.buffer).set(sceneState.tex[10]);
    c.putImageData(wall, 0, 0);
    sealOf(site, 32, 32, 3, c);
    crests.set(site.mapId, new Uint32Array(c.getImageData(0, 0, 64, 64).data.buffer));
  }
  return crests.get(site.mapId);
}

const sides = [[1,0], [0,1], [-1,0], [0,-1]];
export function drawTowers(quad, sites, player, dx, dy, slope) {
  for (const site of sites) {
    if (!site.mapId) continue;
    const rx = site.x - player.x, ry = site.y - player.y;
    const depth = rx * dx + ry * dy;
    if (depth < -4 || Math.abs(rx * dy - ry * dx) > (depth + 4) * slope + 4) continue;
    const kind = stations.get(site.contentId).slot % 6;
    const floor = site.z || 0;
    // Square masonry drums, battered buttresses and a crown specific to the station.
    function course(x, y, low, high, base, tip, tile, light = 1, repeats = 1) {
      for (const [nx, ny] of sides) {
        const front = (rx+x)*nx + (ry+y)*ny;
        if ((front-base)*(high-low) + (base-tip)*(.51 + (player.z || 0) - floor - low) <= 0) continue;
        const corner = (r, h, k) =>
          [site.x+x-r*(nx+k*ny), site.y+y-r*(ny-k*nx), floor + h];
        quad([corner(tip,high,-1), corner(tip,high,1), corner(base,low,1), corner(base,low,-1)],
          tile, repeats, typeof tile === "number" ? Math.max(.25,(high-low)/1.8) : 1,
          0, (nx ? 1.65 : 1.08) * light);
      }
    }
    const crown = 9 + (kind % 3) * .55;
    course(0,0, 2.8,5.4, 2.35,1.66, 10,1,2);
    course(0,0, 5.4,5.85, 1.86,1.86, 13,1.4,2);
    course(0,0, 5.85,crown, 1.56,1.56, crest(site),1.35);
    course(0,0, crown,crown+.45, 1.56,1.98, 3,1.3,2);
    course(0,0, crown+.45,crown+.85, 1.98,1.98, 13,1.25,2);
    course(0,0, crown+.85,crown+1.6, 1.98,.92, 7,1.5,2);
    for (const i of [-1,1]) for (const j of [-1,1]) {
      const x = i*1.76, y = j*1.76;
      const peak = crown + [1.4,3.8,2.4,4.7,2.9,1.9][kind];
      course(x,y, 2.8,5.6, .9,.49, 3);
      course(x,y, 5.6,crown+.7, .49,.32, 10,1.2);
      course(x,y, crown+.7,crown+1, .49,.49, 13,1.45);
      course(x,y, crown+1,peak, .49,kind%2 ? 0 : .22, 7,1.45);
    }
    course(0,0, crown+1.6,crown+2, .92,.92, 13);
    course(0,0, crown+2,crown+[6,3,4.8,2.6,5.4,4][kind], .92,kind===5 ? .52 : 0, 3,1.45);
  }
}
