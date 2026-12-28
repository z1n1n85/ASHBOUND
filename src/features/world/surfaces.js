import { terrainHeight } from "../movement/collision.js";
import { drawTowers } from "../../generation/artwork/spires.js";
import { drawPosts } from "../../generation/artwork/signs.js";
import { doorTexture } from "../../generation/artwork/metal.js";
import { H, W, buf } from "../../generation/artwork/world.js";
import { N } from "./grid.js";
import { abs, clamp, dist, floor, max, min } from "../../shared/math.js";
import { depthMap, tint } from "./raster.js";
import { RISE } from "../../content/world/constants.js";
import { playState } from "../player/play.js";
import { sceneState } from "./scene.js";
import { worldState } from "./world.js";

// Sky pixels normally retain the first wall's depth to hide distant sprites.
// Towers need their own depth only above that wall's silhouette.
const skylineY = new Uint16Array(W);
const towerDepth = new Float32Array(W * H);
function surfaces(dx, dy, eye, hor, F) {
  let towers = worldState.level !== 0;
  function quad(pts, id, s = 1, t = 1, off = 0, brightness = 1, uv = null) {
    let poly = [],
      a;
    for (let i = 0; i < 4; i++) {
      let [x, y, z] = pts[i];
      x -= playState.player.x;
      y -= playState.player.y;
      poly.push([
        x * dx + y * dy,
        -x * dy + y * dx,
        eye - z,
        uv ? uv[i][0] : off + (i === 1 || i === 2 ? s : 0),
        uv ? uv[i][1] : i >= 2 ? t : 0,
      ]);
    }
    let out = [];
    a = poly[3];
    for (let b of poly) {
      if (a[0] < 0.035 !== b[0] < 0.035) {
        let w = (0.035 - a[0]) / (b[0] - a[0]);
        out.push(a.map((u, j) => u + w * (b[j] - u)));
      }
      if (b[0] >= 0.035) out.push(b);
      a = b;
    }
    if (out.length < 3) return;
    let lo = H,
      hi = 0,
      L = W,
      R = 0;
    for (let i of out) {
      let iz = 1 / i[0],
        x = W / 2 + F * i[1] * iz,
        y = hor + F * i[2] * iz;
      i[0] = x;
      i[1] = y;
      i[2] = iz;
      i[3] *= iz * 64;
      i[4] *= iz * 64;
      lo = min(lo, y);
      hi = max(hi, y);
      L = min(L, x);
      R = max(R, x);
    }
    if (L >= W || R < 0) return;
    const pixels = typeof id === "number" ? sceneState.tex[id] : id;
    for (let y = max(0, Math.ceil(lo)); y < min(H, hi); y++) {
      let x1 = 1e6,
        x2 = -1e6,
        z1,
        z2,
        u1,
        u2,
        v1,
        v2;
      a = out[out.length - 1];
      for (let b of out) {
        if (a[1] <= y !== b[1] <= y) {
          let f = (y - a[1]) / (b[1] - a[1]),
            x = a[0] + (b[0] - a[0]) * f,
            iz = a[2] + (b[2] - a[2]) * f,
            u = a[3] + (b[3] - a[3]) * f,
            v = a[4] + (b[4] - a[4]) * f;
          if (x < x1) {
            x1 = x;
            z1 = iz;
            u1 = u;
            v1 = v;
          }
          if (x > x2) {
            x2 = x;
            z2 = iz;
            u2 = u;
            v2 = v;
          }
        }
        a = b;
      }
      if (x1 >= x2) continue;
      let step = 1 / (x2 - x1),
        dz = (z2 - z1) * step,
        du = (u2 - u1) * step,
        dv = (v2 - v1) * step,
        start = max(0, Math.ceil(x1)),
        z = z1 + (start - x1) * dz,
        u = u1 + (start - x1) * du,
        v = v1 + (start - x1) * dv;
      for (let x = start, n = y * W + x; x < min(x2, W); x++, n++, z += dz, u += du, v += dv) {
        let d = 1 / z;
        if (towers) {
          if (y >= skylineY[x] || d > towerDepth[n]) continue;
          towerDepth[n] = d;
        } else {
          if (d > depthMap[n] + 0.0001) continue;
          depthMap[n] = d;
        }
        let f = pixels[(floor(u * d) & 63) + ((floor(v * d) & 63) << 6)];
        if (towers) {
          buf[n] = tint(f, brightness / (1 + d * .019), min(.62, d * .013));
          continue;
        }
        buf[n] = tint(
          f,
          ((f >> 8) & 255) > 198 ? 1.12 : brightness / (1 + 0.093 * d),
          min(0.74, d * 0.03),
        );
      }
    }
  }
  if (towers) {
    towerDepth.fill(Infinity);
    drawTowers(quad, worldState.arch.sites, playState.player, dx, dy, W / (2 * F));
    towers = false;
  }
  if(worldState.arch.terrain){
    const px=playState.player.x,py=playState.player.y;
    if (worldState.arch.terrainCorners) {
      const heights=worldState.arch.terrainCorners;
      const wallTop=new Float32Array(N*N), wallLow=new Float32Array(N*N).fill(Infinity);
      for(let y=1;y<N-1;y++) for(let x=1;x<N-1;x++) {
        const n=x+y*N;
        if(worldState.walls[n]) continue;
        for(const [j,k,l] of [[n-1,0,2],[n+1,1,3],[n-N,0,1],[n+N,2,3]]) if(worldState.walls[j]) {
          wallTop[j]=Math.max(wallTop[j],heights[n*4+k],heights[n*4+l]);
          wallLow[j]=Math.min(wallLow[j],heights[n*4+k],heights[n*4+l]);
        }
      }
      for(let y=1;y<N-1;y++) for(let x=1;x<N-1;x++) {
        const n=x+y*N;
        if(worldState.walls[n]) continue;
        const faces=[[n-1,x,y,x,y+1,0,2],[n+1,x+1,y,x+1,y+1,1,3],
          [n-N,x,y,x+1,y,0,1],[n+N,x,y+1,x+1,y+1,2,3]];
        for(const [j,ax,ay,bx,by] of faces) {
          if(!worldState.walls[j]) continue;
          const top=wallTop[j]+(worldState.arch.high[j] || 3);
          const low=wallLow[j];
          quad([[ax,ay,top],[bx,by,top],[bx,by,low],[ax,ay,low]],worldState.walls[j],1,top-low);
        }
      }
    }

    for(let y=0;y<N-1;y++)for(let x=0;x<N-1;x++){
      const n=x+y*N;
      if(worldState.walls[n] || (x+.5-px)*dx+(y+.5-py)*dy < -2)continue;
      const heights=worldState.arch.terrainCorners;
      const pt=(a,b,k)=>[a,b,heights ? heights[n*4+k] : terrainHeight(a,b)];
      const a=pt(x,y,0), b=pt(x+1,y,1), c=pt(x+1,y+1,3), d=pt(x,y+1,2);
      if (worldState.arch.terrainVertices) {
        quad([a,b,c,c],worldState.ground[n],1,1,0,worldState.zone[n]>=2?.55:1, [[0,0],[1,0],[1,1],[1,1]]);
        quad([a,a,c,d],worldState.ground[n],1,1,0,worldState.zone[n]>=2?.55:1, [[0,0],[0,0],[1,1],[0,1]]);
        /** @type {Array<[number, number[], number[], number, number]>} */
        const edges = [[n+1,b,c,0,2],[n+N,d,c,0,1]];
        if (heights) for (const [j,p,q,k,l] of edges) {
          if (worldState.walls[j]) continue;
          const r=[p[0],p[1],heights[j*4+k]], t=[q[0],q[1],heights[j*4+l]];
          if (p[2] !== r[2] || q[2] !== t[2]) quad([p,q,t,r],7);
        }
      } else quad([a,b,c,d],worldState.ground[n],1,1,0,worldState.zone[n]>=2?.55:1);
    }
  }
  drawPosts(quad, worldState, playState, dx, dy, eye, W / (2 * F));
  for (let a of worldState.arch.rooms) {
    if (
      abs(a.x - playState.player.x) + abs(a.y - playState.player.y) > 31 ||
      dx * (a.x - playState.player.x) + dy * (a.y - playState.player.y) < -5
    )
      continue;
    let x = a.x,
      y = a.y, base = terrainHeight(x,y);
    quad(
      [
        [x - 3.5, y - 3.5, base + 1.33],
        [x + 3.5, y - 3.5, base + 1.33],
        [x + 3.5, y + 3.5, base + 1.33],
        [x - 3.5, y + 3.5, base + 1.33],
      ],
      a.type === 2 ? 18 : 17,
      5,
      5,
      0,
      0.85,
    );
    for (let d of a.doors) {
      let ux = d.d % N,
        uy = Math.trunc(d.d / N);
      function pt(t, h, q = 0) {
        return [d.x - uy * t + q * ux, d.y + ux * t + q * uy, base + h];
      }
      // The door normal points away from the shelter, regardless of camera angle.
      const outside = (playState.player.x - d.x) * ux + (playState.player.y - d.y) * uy > 0;
      const texture = doorTexture(a, outside);
      let k = d.open * 0.5;
      for (let s of [-1, 1]) {
        let v = s * 0.5,
          u = s * k;
        if (k < 0.5)
          quad(
            [pt(v, 1.14), pt(u, 1.14), pt(u, 0), pt(v, 0)],
            texture,
            -s * (0.5 - k),
            1,
            s < 0 ? k : 1 - k,
            1.27,
          );
        const roof = worldState.level === 0 ? 3.25 : 3;
        const face = s * 0.495;
        quad(
          [pt(-0.5, roof, face), pt(0.5, roof, face), pt(0.5, 1.36, face), pt(-0.5, 1.36, face)],
          a.type === 2 ? 13 : 10, 1, roof - 1.36,
        );
        quad(
          [
            pt(-0.5, 1.36, s * 0.495),
            pt(0.5, 1.36, s * 0.495),
            pt(0.5, 1.12, s * 0.495),
            pt(-0.5, 1.12, s * 0.495),
          ],
          21,
          1,
          1,
          0,
          0.94,
        );
      }
    }
  }
  for (let h of worldState.arch.halls) {
    if (dx * (h.x - playState.player.x) + dy * (h.y - playState.player.y) < -5) continue;
    if(h.custom){
      for(let j=-1;j<=2;j++)for(let i=-1;i<=0;i++){
        const x=h.x+i-.5,y=h.y+j*h.vy-.5;
        const pt=(a,b)=>[a,b,terrainHeight(a,b)+clamp((2.5-(b-h.y)*h.vy)/4,0,1)*RISE];
        quad([pt(x,y),pt(x+1,y),pt(x+1,y+1),pt(x,y+1)],19,1,1,0,1.33);
      }continue;
    }
    const base = terrainHeight(h.x,h.y);
    let pt = (x, y, z) => [h.x + x * h.ux + y * h.vx, h.y + x * h.uy + y * h.vy, base + z];
    let a = -3.5,
      b = -1.5,
      d = 2.5,
      u = RISE;
    quad([pt(a, b, u), pt(b, b, u), pt(b, d, 0), pt(a, d, 0)], 19, 1, 3, 0, 1.33);
    for (let x of [a, b]) quad([pt(x, b, u), pt(x, d, 0), pt(x, d, -0.01), pt(x, b, 0)], 13, 4, 1);
    quad([pt(a, b, u), pt(b, b, u), pt(b, b, 0), pt(a, b, 0)], 13, 2, 1);
    if (h.gallery) continue;
    for (let z of [u, u - 0.115])
      quad([pt(a, a, z), pt(-a, a, z), pt(-a, b, z), pt(a, b, z)], 20, 7, 2, 0, z === u ? 1.3 : 0.65);
    for (let y of [a, b])
      quad([pt(a, y, u), pt(-a, y, u), pt(-a, y, u - 0.115), pt(a, y, u - 0.115)], 21, 7, 1);
    for (let x of [a, -a])
      quad([pt(x, a, u), pt(x, b, u), pt(x, b, u - 0.115), pt(x, a, u - 0.115)], 21, 2, 1);
  }
  for (const { x, y, w, h } of worldState.arch.slabs) {
    const rx = x + w / 2 - playState.player.x, ry = y + h / 2 - playState.player.y;
    if (dx * rx + dy * ry < -(abs(dx) * w + abs(dy) * h) / 2) continue;
    const top = terrainHeight(x+.5,y+.5)+RISE, low = top - 0.115;
    const z = eye >= top ? top : low;
    quad([[x,y,z], [x+w,y,z], [x+w,y+h,z], [x,y+h,z]], 20, w, h, 0, z === top ? 1.24 : 0.63);
    for (const j of [y, y+h])
      quad([[x,j,top], [x+w,j,top], [x+w,j,low], [x,j,low]], 21, w, 1);
    for (const i of [x, x+w])
      quad([[i,y,top], [i,y+h,top], [i,y+h,low], [i,y,low]], 21, h, 1);
  }
  if (worldState.arch.slab && dist(worldState.arch.slab, playState.player) < 16) {
    let { x, y } = worldState.arch.slab;
    for (let i = -1; i <= 1; i++) {
      let z = 0.08 + abs(i) * 0.3;
      quad(
        [
          [x - 0.012, y + i - 0.063, 5.8],
          [x - 0.012, y + i + 0.063, 5.8],
          [x - 0.012, y + i + 0.063, z],
          [x - 0.012, y + i - 0.063, z],
        ],
        21,
        1,
        24,
      );
    }
  }
}

// Wind pushes along world X. Viewed head-on, the ash fans out from the horizon.
export {surfaces,skylineY,towerDepth};
