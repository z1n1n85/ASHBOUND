import { clamp } from "./math.js";

const pitchLimit = 40 * Math.PI / 180;
export function pitchAfter(pitch, delta) {
  return clamp(pitch + delta, -pitchLimit, pitchLimit);
}

export function hoverHeight(enemy, time) {
  return enemy.boss?.z === 2 ? 0.1 + 0.055 * Math.sin(time * 2.4) : enemy.air || 0;
}

// Aiming and sprite projection use the same height above the local floor.
export function aimHeight(player, enemy, depth, pitch, time, spread = 0) {
  const feet = (enemy.z || 0) + hoverHeight(enemy, time);
  const height = (player.z || 0) + 0.51 + depth * Math.tan(pitch);
  const hit = clamp(height, feet, feet + enemy.size);
  return Math.abs(height - hit) <= depth * spread ? hit : null;
}
