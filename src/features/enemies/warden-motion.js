import { clamp, sin, round, TAU } from "../../shared/math.js";

// The local horizontal axis follows the doorway, never the camera.
export function gaze(warden, player, time) {
  const side = (player.x - warden.x) * warden.rightX + (player.y - warden.y) * warden.rightY;
  const front = (player.x - warden.x) * warden.rightY - (player.y - warden.y) * warden.rightX;
  const target = clamp(side / Math.max(0.9, -front * 0.62), -1, 1);
  const elapsed = Math.max(0, time - (warden.lookTime ?? time));
  warden.lookTime = time;
  const old = warden.look ?? 0;
  warden.look = old + clamp(target - old, -3.6 * elapsed, 3.6 * elapsed);
  return round(warden.look * 3);
}
const breathing = [3.9, 4.7, 4.2];
export function idlePose(figure, time) {
  const phase = (TAU * time) / breathing[figure] + figure * 1.6;
  const lift = round(1 + sin(phase - 0.18 * sin(phase)));
  // Angle of a small pendulum in discrete steps. Unequal chains, slightly varying amplitude.
  const swing =
    figure === 1
      ? 0
      : round((5 + sin(phase * 0.56)) * sin((TAU * time) / (figure === 0 ? 1.64 : 2.08) + figure));
  return { lift, swing };
}
