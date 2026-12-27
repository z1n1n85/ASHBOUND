import { terrainHeight } from "../movement/collision.js";
import { hoverHeight } from "../movement/aim.js";
import { survey } from "./survey.js";
import { drawWind } from "./wind.js";
import { wardenFrame } from "../../generation/artwork/warden.js";
import { terminalFrame } from "../../generation/artwork/terminals.js";
import {
  beings,
  lords,
  lootArt,
  cartridges,
  echo,
  orb,
  satchel,
  tokens,
  hearts,
  cartograph,
  housings,
  knightIcons,
  monumentImages,
} from "../../generation/artwork/load.js";
import { H, W, buf, frame, v, zBuf } from "../../generation/artwork/world.js";
import { focalLength } from "../../core/state/view.js";
import { species } from "../../content/enemies/enemies.js";
import { gold, ice, ink, path, rect, red, white } from "../../engine/rendering/draw.js";
import { N, cell } from "./grid.js";
import { TAU, abs, clamp, cos, floor, max, min, round, sin } from "../../shared/math.js";
import { depthMap, tint } from "./raster.js";
import { cast, clear } from "./visibility.js";
import { playState } from "../player/play.js";
import { sceneState } from "./scene.js";
import { worldState } from "./world.js";
import { surfaces, skylineY } from "./surfaces.js";
import { foreground } from "./foreground.js";

// Only rendering resolves game objects into canvas frames.
function objectFrame(o, d, time) {
  switch (o.kind) {
    case "mob": {
      if (o.boss) return lords[o.boss.z][o.attack > 0 ? 1 : 0];
      const reacting = o.attack > 0 || o.hurt > 0;
      if (o.echo) return echo[reacting ? 1 : floor(time * 3) % 2];
      const walking = o.beat || (o.active > 0 && !o.sentry && (o.id !== 1 || d > 4.2));
      const step = walking && o.id < 3 ? floor(time * (o.id === 2 ? 3.2 : 4.4) + o.phase) & 1 : 0;
      return beings[o.id * 2 + (reacting ? 1 : step)];
    }
    case "ball":
      return orb;
    case "warden":
      return knightIcons[o.figure];
    case "cartograph":
      return cartograph[floor(time * 5) % cartograph.length];
    case "terminal":
      return housings[0];
    case "monument":
      return monumentImages[o.id];
    case "cache":
    case "backpack":
      return satchel;
    case "relic":
      return tokens[o.item.relic];
    case "heart":
      return hearts[o.item.heart];
    case "loot":
      return o.id === 0 ? cartridges[o.ammo] : lootArt[o.id];
    default:
      return o.frames ? o.frames[floor(time * 5) % o.frames.length] : o.art;
  }
}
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

// Temporary flat sky: ABGR pixel format (#080d19).
const FLAT_SKY = 0xff190d08;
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
  const crypt = worldState.level === 0,
    vault = 3.25;
  const boost = sceneState.flash > 0 ? 0.46 : 0;
  if (worldState.arch.terrain) {
    buf.fill(FLAT_SKY);
    depthMap.fill(Infinity);
  }
  for (let y = max(0, hor + 1); !worldState.arch.terrain && y < H; y++) {
    let d = (F * max(0.05, eye)) / (y - hor),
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
  if (worldState.arch.terrainCorners) {
    zBuf.fill(Infinity);
    skylineY.fill(H);
  } else for (let x = 0; x < W; x++) {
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
      wallBase = worldState.arch.terrainCorners ? worldState.arch.terrain[idx] || 0 : terrainHeight(playState.player.x + vx*d, playState.player.y + vy*d),
      top = hor - size * (height + wallBase - eye),
      bottom = hor + size * (eye - (worldState.arch.terrainCorners ? Math.min(wallBase, ...[idx-1,idx+1,idx-N,idx+N].filter(i=>!worldState.walls[i] && i>=0 && i<N*N).flatMap(i=>Array.from(worldState.arch.terrainCorners.subarray(i*4,i*4+4)))) : wallBase)),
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
        buf[i] = tint(
          ceiling[(u & 63) + 64 * (v & 63)],
          ((edge ? 0.32 : 0.69) + boost) / (1 + depth * 0.09),
          min(0.65, depth * 0.033),
        );
      }
    } else {
      for (let y = 0; y < y0; y++) {
        depthMap[x + y * W] = worldState.arch.terrain ? Infinity : d;
        buf[x + y * W] = FLAT_SKY;
      }
    }
    skylineY[x] = y0;
    let a = sceneState.tex[hit.id],
      u = floor(64 * hit.u) & 63,
      hz = min(0.8, d * 0.037),
      light = ((hit.side ? 0.84 : 1.08) * (1 + boost)) / (1 + d * 0.075);
    for (let y = y0; y < y1; y++) {
      depthMap[x + y * W] = d;
      let l = floor(((y - top) * 64) / size) & 63,
        f =
          crypt && worldState.arch.high[idx] === 3 && y < top + (vault - 3) * size
            ? sceneState.tex[17][u + l * 64]
            : a[u + l * 64],
        lit = (f & 255) > 202 || ((f >> 8) & 255) > 188;
      buf[x + y * W] = tint(f, lit ? 1.17 : light * (l > 59 ? 0.79 : 1), hz);
    }
  }
  surfaces(dx, dy, eye, hor, F);
  drawWind(
    worldState.arch.windBands,
    playState.player,
    playState.gameTime,
    dx,
    dy,
    eye,
    hor,
    F,
    W,
    buf,
    depthMap,
  );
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
      ((o.kind === "flora" || o.kind === "switch") && d < 0.48) ||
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
      a = objectFrame(o, d, playState.gameTime);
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
        ? wardenFrame(o, playState.player, playState.gameTime, a)
        : o.kind === "terminal" && d < 5
          ? terminalFrame(o, playState.gameTime, a)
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
  foreground(F, down);
}

export { renderWorld };
