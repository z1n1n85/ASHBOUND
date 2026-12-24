import { packedPalette } from "../../engine/rendering/palette.js";

// Group neighbouring cells once, after shelters and bypasses have cleared their wind.
export function windBands(wind, walls, width) {
  const bands = [];
  for (let i = 0; i < wind.length; i++) {
    const sign = wind[i];
    if (!sign || walls[i]) continue;
    const start = i;
    while ((i + 1) % width && wind[i + 1] === sign && !walls[i + 1]) i++;
    bands.push({ x: start % width, y: Math.floor(start / width), length: i - start + 1, sign });
  }
  return bands;
}

// Project short trails of airborne ash before drawing actors, using the same depth as the terrain.
export function drawWind(bands, player, time, dx, dy, eye, horizon, focal, width, pixels, depth) {
  const travel = time * 3.2 - 0.2 * Math.cos(time * 4);
  for (const band of bands) {
    const x0 = band.x - player.x, y0 = band.y - player.y;
    if (Math.abs(y0) > 18 || x0 > 18 || x0 + band.length < -18) continue;
    const count = band.length * 3;
    for (let i = 0; i < count; i++) {
      const seed = i * 47 + band.y * 19 + band.x * 13;
      const phase = seed * 0.618 + travel * (0.75 + (seed % 11) * 0.05) / band.length;
      const along = (phase - Math.floor(phase)) * band.length;
      const x = x0 + (band.sign > 0 ? along : band.length - along);
      const y = y0 + 0.06 + (seed % 29) * 0.031;
      const d = dx * x + dy * y;
      if (d < 0.85 || d > 18) continue;
      const side = dx * y - dy * x;
      if (Math.abs(side) * focal > width * d / 2 + focal) continue;
      const z = 0.11 + (seed % 23) * 0.037 + 0.065 * Math.sin(seed + time * 5);
      const tail = Math.min(along, 0.32 + (seed % 7) * 0.074);
      const steps = Math.min(42, Math.ceil(tail * focal / d));
      for (let j = 0; j <= steps; j++) {
        const f = j / (steps || 1), offset = band.sign * tail * f;
        const distance = d - dx * offset;
        if (distance < 0.65) break;
        const scale = focal / distance;
        const u = Math.round(width / 2 + (side + dy * offset) * scale);
        const v = Math.round(horizon + (eye - z + 0.04 * f * f) * scale);
        const n = v * width + u;
        if (u < 0 || u >= width || !(distance < depth[n])) continue;
        pixels[n] = packedPalette[j === 0 ? (seed % 5 ? 9 : 12) : f < 0.36 ? 13 : f < 0.7 ? 6 : 5];
      }
    }
  }
}
