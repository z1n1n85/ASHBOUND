import { PI, abs, cos, sin, wrap } from "./math.js";

// Follow the shortest arc. Stop subpixel drift so the paused map can stay cached.
export function followHeading(previous, angle, dt) {
  if (previous == null) return angle;
  const delta = wrap(angle - previous);
  if (abs(delta) < 0.001) return angle;
  return wrap(previous + delta * (1 - Math.exp(-dt / 0.105)));
}

export function mapProjection(heading, scale, small) {
  const rotation = -PI / 2 - heading;
  const c = cos(rotation),
    s = sin(rotation);
  // Keep the entire square floor visible, including the corners on diagonals.
  return { rotation, c, s, scale: small ? scale : scale / (abs(c) + abs(s)) };
}
