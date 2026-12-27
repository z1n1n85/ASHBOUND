import { canvas } from "../../engine/rendering/canvas.js";
import { rect, path, ink, amber, white } from "../../engine/rendering/draw.js";
import { label } from "../../engine/rendering/font.js";
import { sealOf } from "./seals.js";
import { D } from "../../features/world/grid.js";
import { sceneState } from "../../features/world/scene.js";
import { themes } from "../../content/biomes/zones.js";

// One face per approach. The arrow is relative to that face, never to the camera.
const plates = new Map();
function plate(arm, side, level) {
  const turn = arm ? (D.indexOf(arm.d) - side + 4) % 4 : 0;
  const site = arm?.site;
  const key = [level, site?.mapId || site?.kind, turn].join("/");
  if (plates.has(key)) return plates.get(key);
  const c = canvas(64, 64).getContext("2d");
  const { wall, trim } = themes[level];
  const bar = (x, y, w, h, color) => rect(x, y, w, h, color, c);
  const edge = level === 2 ? "#8d7158" : "#586b80";
  const shade = "#1e1f29";
  const stone = c.createImageData(64, 64);
  new Uint32Array(stone.data.buffer).set(sceneState.tex[13]);
  c.putImageData(stone, 0, 0);
  bar(0, 30, 64, 2, ink);
  c.globalAlpha = 0.35;
  bar(1, 0, 62, 30, wall);
  bar(2, 1, 60, 1, edge);
  path([4,8,9,3,55,3,60,8,60,24,55,29,9,29,4,24], trim, c);
  c.globalAlpha = 1;
  bar(3, 1, 58, 1, "#8d7158");
  bar(6, 28, 52, 1, "#584941");
  for (const x of [2, 60]) {
    bar(x, 6, 2, 20, shade);
    bar(x, 7, 1, 17, edge);
    for (const y of [3, 26]) {
      bar(x, y, 2, 3, shade);
      bar(x, y, 2, 1, "#8d7158");
    }
  }
  if (site) {
    if (site.mapId) sealOf(site, 18, 16, 2, c, false);
    else label(site.kind === "lift" ? "Л" : "С", 18, 16, 21, white, "center", "", c);
    bar(32, 6, 1, 20, shade);
    bar(33, 6, 1, 20, edge);
    c.translate(46, 16);
    c.rotate(turn * Math.PI / 2);
    const arrow = [0,-11,10,1,3,0,3,9,-3,9,-3,0,-10,1];
    path(arrow, ink, c, 2);
    path(arrow, amber, c);
    path([-8,0,0,-10,8,0,0,-6], white, c);
  } else label("?", 32, 16, 22, edge, "center", "", c);
  const pixels = new Uint32Array(c.getImageData(0, 0, 64, 32).data.buffer);
  plates.set(key, pixels);
  return pixels;
}

const approaches = [[1,0],[0,1],[-1,0],[0,-1]];
export function drawPosts(quad, world, play, dx, dy, eye, halfFov) {
  const { arch, level } = world;
  const { player, run, gameTime } = play;
  const scan = run.pulse?.level === level && gameTime - run.pulse.start < 3;
  for (const post of arch.posts) {
    const { x, y, arms } = post;
    const rx = x - player.x, ry = y - player.y;
    const depth = rx * dx + ry * dy;
    if (depth < -0.5 || depth > 24 || Math.abs(ry * dx - rx * dy) > (depth + 0.5) * halfFov + 0.5) continue;
    const lit = !post.hidden || arch.powered || (scan && Math.hypot(x-run.pulse.x,y-run.pulse.y) <= 15);
    const { rings } = post;
    // Square stone courses. Each ring joins the next at the same four corners.
    for (const [side, [nx, ny]] of approaches.entries()) {
      const along = rx * nx + ry * ny;
      const light = nx ? 1.24 : 0.88;
      function point(r, z, k) {
        return [x - r * (nx + k * ny), y - r * (ny - k * nx), z + (post.z || 0)];
      }
      let arm = arms.length;
      for (let i = 1; i < rings.length; i++) {
        const [z, r] = rings[i - 1];
        const [h, s, material, brightness, v] = rings[i];
        if (material === null) arm--;
        // Cull faces pointing away from the eye, including sloping bevels.
        if ((along - r) * (h - z) + (r - s) * (eye - z - (post.z || 0)) <= 0) continue;
        const texture = material ?? plate(lit ? arms[arm] : null, side, level);
        quad([point(s,h,-1),point(s,h,1),point(r,z,1),point(r,z,-1)],
          texture, 1, v, 0, light * brightness);
      }
    }
  }
}
