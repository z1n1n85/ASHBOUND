import { terrainHeight } from "../movement/collision.js";
import { cameraTilt, hoverHeight, shotOffset } from "../movement/aim.js";
import { drawTowers } from "../../generation/artwork/spires.js";
import { drawPosts } from "../../generation/artwork/signs.js";
import { survey } from "./survey.js";
import { drawWind } from "./wind.js";
import { wardenFrame } from "../../generation/artwork/warden.js";
import { terminalFrame } from "../../generation/artwork/terminals.js";
import { beings } from "../../generation/artwork/load.js";
import { doorTexture } from "../../generation/artwork/metal.js";
import { guns } from "../../generation/artwork/weapons.js";
import { H, W, buf, frame, v, view, zBuf } from "../../generation/artwork/world.js";
import { focalLength } from "../../core/state/view.js";
import { species } from "../../content/enemies/enemies.js";
import { gunCol } from "../../content/weapons/weapons.js";
import { g } from "../../engine/rendering/canvas.js";
import { gold, ice, ink, milk, path, rect, red, white } from "../../engine/rendering/draw.js";
import { N, cell } from "./grid.js";
import { PI, TAU, abs, clamp, cos, dist, floor, max, min, round, sin } from "../../shared/math.js";
import { depthMap, tint } from "./raster.js";
import { cast, clear } from "./visibility.js";
import { RISE } from "../../content/world/constants.js";
import { bagState } from "../inventory/bag.js";
import { menuState } from "../../ui/menu.js";
import { playState } from "../player/play.js";
import { sceneState } from "./scene.js";
import { worldState } from "./world.js";

// Sky pixels normally retain the first wall's depth to hide distant sprites.
// Towers need their own depth only above that wall's silhouette.
const skylineY = new Uint16Array(W);
const towerDepth = new Float32Array(W * H);
function surfaces(dx, dy, eye, hor, F) {
  let towers = worldState.level !== 0;
  function quad(pts, id, s = 1, t = 1, off = 0, brightness = 1) {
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
        off + (i === 1 || i === 2 ? s : 0),
        i >= 2 ? t : 0,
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
    for(let y=max(0,floor(py)-28);y<min(N-1,floor(py)+29);y++)for(let x=max(0,floor(px)-28);x<min(N-1,floor(px)+29);x++){
      const n=x+y*N;
      if(worldState.walls[n] || (x+.5-px)*dx+(y+.5-py)*dy < -2)continue;
      const pt=(a,b)=>[a,b,terrainHeight(a,b)];
      quad([pt(x,y),pt(x+1,y),pt(x+1,y+1),pt(x,y+1)],worldState.ground[n],1,1,0,worldState.zone[n]>=2?.55:1);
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
      y = a.y;
    quad(
      [
        [x - 3.5, y - 3.5, 1.33],
        [x + 3.5, y - 3.5, 1.33],
        [x + 3.5, y + 3.5, 1.33],
        [x - 3.5, y + 3.5, 1.33],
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
        return [d.x - uy * t + q * ux, d.y + ux * t + q * uy, h];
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
    let pt = (x, y, z) => [h.x + x * h.ux + y * h.vx, h.y + x * h.uy + y * h.vy, z];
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
    const top = RISE, low = top - 0.115;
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
function windStreaks(dx, dy, hor) {
  const t = playState.gameTime,
    drift = worldState.windHere;
  const gust = 0.8 + 0.2 * sin(t * 4);
  const distance = drift * (t * 270 - 17 * cos(t * 4));
  for (let i = 0; i < 96; i++) {
    const near = i % 3 === 0,
      speed = 0.73 + (i % 13) * 0.064;
    const phase = ((((i * 97 + distance * speed) % (W + 160)) + (W + 160)) % (W + 160)) - 80;
    const across = phase - W / 2,
      depth = 1 + (dx * across) / W;
    const x = W / 2 + (dx * (((i * 151) % W) - W / 2) - dy * across) / depth;
    const y = hor + (((i * 71) % H) - hor + sin(i * 17 + t * 4) * 6) / depth;
    if (y < 0 || y >= H || x < -64 || x > W + 64 || (abs(y - hor) < 28 && abs(x - W / 2) < 82)) continue;
    const length = ((near ? 48 : 25) * speed * gust * min(1, (W / 2 + 80 - abs(across)) / 55)) / depth;
    const vx = drift * (-dy - (dx * (x - W / 2)) / W),
      vy = (-drift * dx * (y - hor)) / W;
    const tail = i % 4 ? "#b6d6ef60" : "#f2cd9266";
    path([x - vx * length, y - vy * length, x, y], tail, v, near ? 2 : 1);
    path([x - vx * length * 0.4, y - vy * length * 0.4, x, y], near ? "#e1f4ffae" : "#d4ebff7a", v, 1);
    if (near) rect(x, y, 2, 2, i % 4 ? "#eee6d2" : "#f8ae42", v);
  }
}

const skyOffsets = new Int32Array(H);
function renderWorld() {
  const F = focalLength(W);
  let down = playState.fall > 0 ? min(1, (1.24 - playState.fall) * 4.6, playState.fall / 0.65) : 0,
    eye = 0.51 + (playState.player.z || 0) - 0.32 * down;
  let dx = cos(playState.player.angle),
    dy = sin(playState.player.angle),
    cx = -dy / F,
    cy = dx / F;
  let hor = round(
      H / 2 +
        F * Math.tan(playState.aim) -
        49 * down +
        sin(playState.walk * 2) * playState.moving * 1.8 +
        sceneState.kick * 3 +
        (sceneState.shake > 0 ? (Math.random() - 0.5) * sceneState.shake * 55 : 0),
    ),
    mid = W / 2;
  const crypt = worldState.level === 0, vault = 3.25;
  const skyRow = round(1800 * (playState.player.angle / TAU + 1)),
    boost = sceneState.flash > 0 ? 0.46 : 0;
  if (!crypt) {
    const skyline = worldState.level === 2 ? 204 : 230;
    for (let y = 0; y < H; y++)
      skyOffsets[y] = 1800 * clamp(round(skyline + (y - hor) * min(1, skyline / max(1, hor))), 0, 239);
  }
  for (let y = max(0, hor + 1); y < H; y++) {
    let d = (F * max(.05,eye)) / (y - hor),
      sx = cx * d,
      sy = cy * d,
      x0 = playState.player.x + dx * d - sx * mid,
      y0 = playState.player.y + dy * d - sy * mid,
      light = (1.14 + boost) / (1 + 0.113 * d),
      hz = min(0.84, d * 0.038);
    for (let j = 0, i = y * W; j < W; j++, i++, x0 += sx, y0 += sy) {
      let cellI = (x0 | 0) + (y0 | 0) * N,
        u = ((x0 * 64) | 0) & 63,
        l = ((y0 * 64) | 0) & 63;
      let f = sceneState.tex[worldState.ground[cellI] || 0][u + l * 64],
        occ =
          worldState.arch.obstacles[cellI]?.arms ||
          (u < 8 && worldState.walls[cellI - 1]) ||
          (u > 55 && worldState.walls[cellI + 1]) ||
          (l < 8 && worldState.walls[cellI - N]) ||
          (l > 55 && worldState.walls[cellI + N]);
      let z = worldState.zone[cellI];
      if (z >= 2) {
        let line =
          (u < 3 && worldState.zone[cellI - 1] !== z) ||
          (u > 60 && worldState.zone[cellI + 1] !== z) ||
          (l < 3 && worldState.zone[cellI - N] !== z) ||
          (l > 60 && worldState.zone[cellI + N] !== z);
        f = line
          ? z === 0
            ? 0x9ffb78
            : z === 2
              ? 0x465c80
              : 0x324072
          : ((f >> 1) & 0x7f7f7f) + (z === 0 ? 0x2a4010 : z === 2 ? 0x16202a : 0x141427);
      }
      depthMap[i] = worldState.arch.terrain ? Infinity : d;
      buf[i] = tint(f, occ ? light * 0.55 : light, hz);
    }
  }
  for (let x = 0; x < W; x++) {
    let vx = dx + cx * (x - mid),
      vy = dy + cy * (x - mid);
    let hit = cast(playState.player.x, playState.player.y, vx, vy, N * Math.SQRT2),
      d = hit.d,
      size = F / d,
      idx =
        floor(playState.player.x + vx * (d + 0.00001)) +
        N * floor(playState.player.y + vy * (d + 0.00001)),
      // In the crypt the upper quarter-block joins the three-block perimeter to the vault.
      height = crypt ? vault : worldState.arch.high[idx] || 3,
      top = hor - size * (height + (worldState.arch.terrain?.[idx] || 0) - eye),
      bottom = hor + size * (eye - (worldState.arch.terrain?.[idx] || 0)),
      y0 = clamp(Math.ceil(top), 0, H),
      y1 = min(H, Math.ceil(bottom));
    zBuf[x] = d;
    if (crypt) {
      // Intersect each eye ray with the roof in world space, including on upper decks.
      const ceiling = sceneState.tex[17];
      for (let y = 0, i = x; y < y0; y++, i += W) {
        const depth = (F * (vault - eye)) / (hor - y);
        const u = (playState.player.x + vx * depth) * 32;
        const v = (playState.player.y + vy * depth) * 32;
        const edge = (u & 63) < 3 || (v & 63) < 3;
        depthMap[i] = depth;
        buf[i] = tint(ceiling[(u & 63) + 64 * (v & 63)],
          ((edge ? 0.32 : 0.69) + boost) / (1 + depth * 0.09), min(0.65, depth * 0.033));
      }
    } else {
      const sx = (skyRow + round((Math.atan((x - mid) / F) * 1800) / TAU)) % 1800;
      for (let y = 0; y < y0; y++) {
        const px = sceneState.skyData[sx + skyOffsets[y]];
        depthMap[x + y * W] = worldState.arch.terrain ? Infinity : d;
        buf[x + y * W] = worldState.level === 2 ? tint(px, 1.08, 0.06) : px;
      }
    }
    skylineY[x] = y0;
    let a = sceneState.tex[hit.id],
      u = floor(64 * hit.u) & 63,
      hz = min(0.8, d * 0.037),
      light = ((hit.side ? 0.84 : 1.08) * (1 + boost)) / (1 + d * 0.075);
    for (let y = y0; y < y1; y++) {
      depthMap[x + y * W] = d;
      let l =
          floor(
            ((y - top) * 64) / size,
          ) & 63,
        f = crypt && worldState.arch.high[idx] === 3 && y < top + (vault - 3) * size
          ? sceneState.tex[17][u + l * 64]
          : a[u + l * 64],
        lit = (f & 255) > 202 || ((f >> 8) & 255) > 188;
      buf[x + y * W] = tint(f, lit ? 1.17 : light * (l > 59 ? 0.79 : 1), hz);
    }
  }
  surfaces(dx, dy, eye, hor, F);
  drawWind(worldState.arch.windBands, playState.player, playState.gameTime,
    dx, dy, eye, hor, F, W, buf, depthMap);
  v.putImageData(frame, 0, 0);
  v.imageSmoothingEnabled = false;
  let all = [];

  for (let list of [worldState.objects, worldState.enemies, worldState.shots, worldState.particles])
    for (let o of list) {
      let x = o.x - playState.player.x,
        y = o.y - playState.player.y;
      o.depth = dx * x + dy * y;
      o.proj = dy * -x + dx * y;
      if (o.depth >= 0.12 && o.depth <= 22 && abs(o.proj) < (o.depth * W) / (2 * F) + 1.6) all.push(o);
    }
  all.sort((a, b) => b.depth - a.depth);
  for (let o of all) {
    let d = o.depth;
    if (
      d < 0.12 ||
      d > 22 ||
      (o.kind === "loot" && d < 0.57) ||
      ((o.kind === "flora" || o.kind==="switch") && d < 0.48) ||
      (o.kind === "monument" && d < 0.55) ||
      (["terminal", "cartograph"].includes(o.kind) && d < 0.49)
    )
      continue;
    let scale = F / d,
      x = round(mid + o.proj * scale),
      base = hor + scale * (eye - (o.kind ? o.z || 0 : 0));
    if (o.kind === "warden" && d < 0.48) continue;
    if (!o.kind) {
      let py = round(base - scale * o.z);
      if (x >= 0 && x < W && py >= 0 && py < H && d < depthMap[x + W * py])
        rect(x, py, scale * 0.035 + 1, scale * 0.035 + 1, o.color, v);
      continue;
    }
    let enemy = o.kind === "mob",
      ball = o.kind === "ball",
      terminal = ["terminal", "cartograph"].includes(o.kind),
      a = o.boss
        ? o.frames[o.attack > 0 ? 1 : 0]
        : enemy && o.frames
          ? o.frames[o.attack > 0 || o.hurt > 0 ? 1 : floor(playState.gameTime * 3) % 2]
          : enemy
            ? beings[
                o.id * 2 +
                  (o.attack > 0 || o.hurt > 0
                    ? 1
                    : (o.beat || (o.active > 0 && !o.sentry && (o.id !== 1 || d > 4.2))) && o.id < 3
                      ? floor(playState.gameTime * (o.id === 2 ? 3.2 : 4.4) + o.phase) & 1
                      : 0)
              ]
            : o.frames
              ? o.frames[floor(playState.gameTime * 5) % o.frames.length]
              : o.art;
    if (enemy && o.id >= 4 && o.beat)
      base -= round(scale * 0.024 * abs(sin(playState.time * species[o.id].speed * 6 + o.phase)));
    const hover = enemy ? hoverHeight(o, playState.gameTime) : 0;
    let h = max(1, round(scale * o.size)),
      w = round((h * a.width) / a.height),
      left = x - (w >> 1),
      y = round(base - h - (ball ? 0.39 : hover) * scale);
    if (left >= W || left + w < 0) continue;
    let l = max(0, left),
      r = min(W, left + w);
    while (l < r && zBuf[l] < d) l++;
    while (l < r && zBuf[r - 1] < d) r--;
    if (l >= r) continue;
    v.save();
    v.beginPath();
    // Intersect the whole sprite with the depth buffer. A bridge may cut a column into several visible spans.
    let top = clamp(y - 12, 0, H),
      bottom = clamp(Math.ceil(base + 6), 0, H),
      dNear = d - 0.0001;
    let from = l,
      lastStart = -1,
      lastEnd = -1;
    for (let u = l; u < r; u++) {
      let lo = top,
        hi = bottom;
      while (lo < hi && depthMap[u + W * lo] < dNear) lo++;
      while (hi > lo && depthMap[u + W * (hi - 1)] < dNear) hi--;
      let j = lo;
      while (j < hi && depthMap[u + W * j] >= dNear) j++;
      if (lo !== lastStart || j !== lastEnd) {
        if (lastEnd > lastStart) v.rect(from, lastStart, u - from, lastEnd - lastStart);
        from = u;
        lastStart = lo;
        lastEnd = j;
      }
      while (j < hi) {
        while (j < hi && depthMap[u + W * j] < dNear) j++;
        let a = j;
        while (j < hi && depthMap[u + W * j] >= dNear) j++;
        if (j > a) v.rect(u, a, 1, j - a);
      }
    }
    if (lastEnd > lastStart) v.rect(from, lastStart, r - from, lastEnd - lastStart);
    v.clip();
    if (!ball) {
      v.fillStyle = "#0a05089e";
      v.beginPath();
      v.ellipse(x, base - 3, w * 0.49, w * 0.105, 0, 0, TAU);
      v.fill();
    }
    if (ball) {
      let glow = v.createRadialGradient(x, y + h * 0.5, 0, x, y + h * 0.5, h * 0.74);
      glow.addColorStop(0, "#ff9918df");
      glow.addColorStop(1, "#ff521000");
      rect(x - h * 0.75, y - h * 0.25, 1.5 * h, 1.5 * h, glow, v);
    }
    if (o.hurt > 0.09) v.filter = "brightness(1.58) sepia(0.28)";
    v.globalAlpha = o.boss ? 1 : max(0.85, 1 - d * 0.008) * (terminal ? min(1, (d - 0.46) * 2) : 1);
    const image =
      o.kind === "warden"
        ? wardenFrame(o, playState.player, playState.gameTime)
        : o.kind === "terminal" && d < 5
          ? terminalFrame(o, playState.gameTime)
          : a;
    v.drawImage(image, left, y, w, h);
    v.globalAlpha = 1;
    v.filter = "none";
    if (enemy && o.id === 1) {
      let isStep = a === beings[3],
        visor = y + h * (isStep ? 0.11 : 0.09),
        u = left + w * (isStep ? 0.437 : 0.49);
      rect(u - w * 0.077, visor, w * 0.15 + 1, max(1, h * 0.017), red, v);
      rect(u - w * 0.04, visor, w * 0.07 + 1, max(1, h * 0.0075), gold, v);
    }
    if (enemy && o.attack > 0.18 && (o.id === 1 || o.id === 3 || o.id === 6)) {
      for (let offset of o.id === 1 ? [-0.32] : [-0.28, 0.28]) {
        let mx = x + w * offset,
          my = y + h * (o.id === 1 ? 0.47 : 0.09),
          sz = max(2, h * 0.079);
        for (let k = 0; k < 3; k++) {
          let q = sz * (1 - k * 0.27);
          path(
            [
              mx - q,
              my,
              mx - q * 0.28,
              my - q * 0.29,
              mx,
              my - q * 1.6,
              mx + q * 0.35,
              my - q * 0.35,
              mx + q,
              my,
              mx + q * 0.3,
              my + q * 0.38,
              mx,
              my + q,
              mx - q * 0.3,
              my + q * 0.3,
            ],
            [red, gold, white][k],
            v,
          );
        }
      }
    }
    if (enemy && !o.boss && (o.hurt > 0 || o.id === 3) && clear(playState.player, o)) {
      let top = max(18, y - 10),
        width = min(w * 0.76, 64);
      rect(x - width / 2, top, width, 8, ink, v);
      rect(x - width / 2 + 1, top + 1, ((width - 2) * o.hp) / o.maxHp, 6, red, v);
    }
    if (o.kind === "loot" && d > 1.3 && d < 7) {
      let c = [gold, red, ice][o.id];
      path([x - 4, y - 8, x, y - 4, x + 4, y - 8, x, y - 1], c, v);
    }

    v.restore();
  }
  if (worldState.level !== 2 && !worldState.arch.room[cell(playState.player)])
    for (let i = 0; i < 14; i++) {
      let x = (i * 53 + playState.gameTime * 25) % W,
        y = (i * 129 + playState.gameTime * (24 + (i % 18))) % H;
      rect(
        x,
        y,
        1,
        worldState.level === 1 ? 2 : 1,
        worldState.level === 1 ? "#d4ebff90" : "#ffaf467f",
        v,
      );
    }
  survey(v, dx, dy, eye, hor, F, W, H);
  if (worldState.windHere) windStreaks(dx, dy, hor);
  const { roll, scale } = cameraTilt(playState.lean, W / H);
  const offset = F * Math.tan(shotOffset(playState.lean));
  let x = round(W / 2 + offset + sin(playState.walk) * playState.moving * 6 + bagState.bias * 10),
    y = round(
      H -
        111 +
        down * 96 +
        (!worldState.zone[cell(playState.player)] ? 67 : 0) +
        abs(sin(playState.walk)) * playState.moving * 5 -
        sceneState.kick * 8 +
        (playState.sprint ? 13 : 0) +
        sin(playState.time * 2) * 1.4,
    ),
    zoom = playState.brace ? 1.11 : 1;
  if (sceneState.flash > 0) {
    let yy = y + 6,
      r = 30 + Math.random() * 17;
    for (let j = 0; j < 3; j++) {
      let pts = [];
      for (let k = 0; k < 28; k++) {
        let a = (k * PI) / 14,
          h = r * (1 - 0.27 * j) * (k % 2 ? 0.42 : 0.7 + Math.random() * 0.6);
        pts.push(round(x + cos(a) * h), round(yy + sin(a) * h));
      }
      path(pts, [gunCol[playState.player.gun], milk, "#ffffd4"][j], v);
    }
  }
  if (playState.player.gun === 3) {
    x -= round(22 * sin(sceneState.kick * PI));
    y -= round(18 * sin(sceneState.kick * PI));
  }
  if (playState.player.gun === 2 && sceneState.flash > 0) path([x, y + 8, W / 2 + offset, H / 2], gunCol[2], v, 3);
  if (playState.player.gun < 4)
    v.drawImage(
      guns[playState.player.gun === 3 ? 3 + Math.min(5, Math.floor(sceneState.kick * 6)) : playState.player.gun],
      round(x - (guns[playState.player.gun].width / 2) * zoom),
      y,
      round(guns[playState.player.gun].width * zoom),
      round(128 * zoom),
    );
  if (sceneState.hitFX > 0) rect(0, 0, W, H, "rgba(243,28,4," + sceneState.hitFX * 0.58 + ")", v);

  g.save();
  g.imageSmoothingEnabled = false;
  g.translate(640, 360);
  g.rotate(roll + down * 0.35 * playState.fallSide);
  g.scale(scale, scale);
  if (down > 0) g.scale(1.005 + 0.64 * down, 1.005 + 0.64 * down);
  g.drawImage(view, -640, -360, 1280, 720);
  g.restore();

  sceneState.crossX = 640 + round(offset * 2.5 * scale * cos(roll));
  sceneState.crossY = 360 + round(offset * 2.5 * scale * sin(roll));
}

export { renderWorld };
