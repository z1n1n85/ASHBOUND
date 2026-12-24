import { hiss, sound } from "../audio/audio.js";
import { N } from "../world/grid.js";
import { abs, clamp, dist, floor } from "../../shared/math.js";
import { free } from "../../engine/physics/space.js";
import { postRadius } from "../../generation/world/junctions.js";
import { RISE } from "../../content/world/constants.js";
import { playState } from "../player/play.js";
import { worldState } from "../world/world.js";

export function terrainHeight(x,y) {
  const t=worldState.arch.terrain;
  if(!t)return 0;
  const a=clamp(x-.5,0,N-2), b=clamp(y-.5,0,N-2), i=floor(a),j=floor(b),u=a-i,v=b-j;
  return (t[i+j*N]*(1-u)+t[i+1+j*N]*u)*(1-v)+(t[i+(j+1)*N]*(1-u)+t[i+1+(j+1)*N]*u)*v;
}
function elevation(x, y, from = 0) {
  let i = floor(x) + N * floor(y),
    r = worldState.arch.ramp[i];
  if (worldState.arch.terrain) return terrainHeight(x,y);
  if (r) return clamp((2.5 - (x - r.x) * r.vx - (y - r.y) * r.vy) / 4, 0, 1) * RISE;
  return worldState.arch.deck[i] && from > RISE * 0.55 ? RISE : 0;
}
function doorStep(dt, shut = false) {
  for (let d of worldState.arch.doors) {
    let want = !shut && dist(d, playState.player) < (d.want ? 2.16 : 1.75);
    if (want !== d.want) {
      if (dist(d, playState.player) < 4) {
        sound(want ? 100 : 215, 0.3, "triangle", 0.11, want ? 300 : 80);
        hiss(0.25, 0.054);
      }
      d.want = want;
    }
    d.open = clamp(d.open + dt * (d.want ? 2.55 : -1.85), 0, 1);
  }
}
export function hitsPost(x, y, height, radius = 0) {
  const post = worldState.arch.obstacles?.[floor(x) + N * floor(y)];
  if (!post?.rings) return false;
  const extent = height === null ? Math.min(0.5, 0.34 + radius) : postRadius(post, height);
  return abs(x - post.x) < extent && abs(y - post.y) < extent;
}
function spaceFree(x, y, r) {
  if (!free(worldState.walls, N, x, y, r) || hitsPost(x, y, null, r)) return false;
  for (let u of [-r, r])
    for (let v of [-r, r]) {
      let door = worldState.arch.shutter[floor(x + u) + N * floor(y + v)];
      if (door && door.open < 0.8) return false;
    }
  return true;
}
function move(o, x, y, r = 0.21) {
  function tryAt(a, b) {
    if (!spaceFree(a, b, r)) return;
    let n = floor(a) + floor(b) * N;
    if (o !== playState.player && (!worldState.zone[n] || worldState.arch.ramp[n] || (worldState.arch.arena && worldState.arch.arena[n] !== worldState.arch.arena[floor(o.x)+N*floor(o.y)]))) return;
    let h = elevation(a, b, o.z || 0);
    if (!worldState.arch.terrain && abs(h - (o.z || 0)) > 0.21) return;
    o.x = a;
    o.y = b;
    o.z = h;
  }
  tryAt(o.x + x, o.y);
  tryAt(o.x, o.y + y);
}
function visible(a, b) {
  let n = Math.ceil(dist(a, b) * 5),
    h = a.z || 0,
    z = b.z || 0;
  if (abs(h - z) > 0.6 && n < 3) return false;
  for (let j = 1; j < n; j++) {
    let k = j / n,
      x = a.x + (b.x - a.x) * k,
      y = a.y + (b.y - a.y) * k,
      i = floor(x) + floor(y) * N;
    let elev = 0.5 + h + (z - h) * k;
    if (
      hitsPost(x, y, elev) ||
      worldState.arch.shutter[i]?.open < 0.79 ||
      (worldState.arch.ramp[i] && elev < elevation(x, y)) ||
      (worldState.arch.deck[i] && abs(elev - (RISE - 0.055)) < 0.108)
    )
      return false;
  }
  return true;
}

export { doorStep, elevation, move, spaceFree, visible };
