const PI = Math.PI,
  TAU = 2 * PI,
  { sin, cos, floor, abs, round, max, min, hypot, atan2 } = Math;

const clamp = (x, l, h) => min(h, max(l, x)),
  wrap = (t) => atan2(sin(t), cos(t)),
  dist = (a, b) => hypot(a.x - b.x, a.y - b.y);

export { PI, TAU, abs, atan2, clamp, cos, dist, floor, hypot, max, min, round, sin, wrap };
