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
  const vertices = worldState.arch.terrainVertices;
  if (vertices) {
    const a = clamp(x, 0, N - 0.00001), b = clamp(y, 0, N - 0.00001);
    const i = floor(a), j = floor(b), u = a-i, v = b-j, k = i+j*(N+1);
    const c = worldState.arch.terrainCorners, n = (i+j*N)*4;
    const z = c ? c[n] : vertices[k], right = c ? c[n+1] : vertices[k+1], down = c ? c[n+2] : vertices[k+N+1], end = c ? c[n+3] : vertices[k+N+2];
    return u >= v ? z + u*(right-z) + v*(end-right) : z + v*(down-z) + u*(end-down);
  }
  const a=clamp(x-.5,0,N-2), b=clamp(y-.5,0,N-2), i=floor(a),j=floor(b),u=a-i,v=b-j;
  return (t[i+j*N]*(1-u)+t[i+1+j*N]*u)*(1-v)+(t[i+(j+1)*N]*(1-u)+t[i+1+(j+1)*N]*u)*v;
}
function elevation(x, y, from = 0) {
  let i = floor(x) + N * floor(y),
    r = worldState.arch.ramp[i];
  const base = terrainHeight(x,y);
  if (r) return base + clamp((2.5 - (x - r.x) * r.vx - (y - r.y) * r.vy) / 4, 0, 1) * RISE;
  return base + (worldState.arch.deck[i] && from - base > RISE * 0.55 ? RISE : 0);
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
  const extent = height === null ? Math.min(0.5, 0.34 + radius) : postRadius(post, height - (post.z || 0));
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
    if (o !== playState.player && (!worldState.zone[n] || worldState.arch.ramp[n])) return;
    let h = elevation(a, b, o.z || 0);
    if (abs(h - (o.z || 0)) > 0.21) return;
    if (worldState.arch.terrainCorners && abs(terrainHeight(a,b)-terrainHeight(o.x,o.y)) > 0.500001 * Math.hypot(a-o.x,b-o.y) + 0.00001) return;
    o.x = a;
    o.y = b;
    o.z = h;
  }
  // Short steps keep steep corridor transitions traversable at low frame rates.
  const steps = worldState.arch.terrainVertices && abs(terrainHeight(o.x+x,o.y+y)-terrainHeight(o.x,o.y)) > 0.21 ? Math.max(1, Math.ceil(Math.max(abs(x), abs(y)) / 0.02)) : 1;
  for (let i = 0; i < steps; i++) {
    tryAt(o.x + x / steps, o.y);
    tryAt(o.x, o.y + y / steps);
  }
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
      ((worldState.arch.ramp[i] || worldState.arch.terrainVertices) && elev < elevation(x, y)) ||
      (worldState.arch.deck[i] && abs(elev - (terrainHeight(x,y) + RISE - 0.055)) < 0.108)
    )
      return false;
  }
  return true;
}

export { doorStep, elevation, move, spaceFree, visible };
