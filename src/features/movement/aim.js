import { clamp } from "../../shared/math.js";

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

// The inventory gauge has a 40 px balanced band and 75 px travel per unit of bias.
export const balanceBand = 20 / 75;
export function updateLean(lean, bias, braced, dt) {
  const excess = clamp((Math.abs(bias) - balanceBand) / (1 - balanceBand), 0, 1);
  const target = Math.sign(bias) * excess * (braced ? 0.25 : 1);
  const next = target + (lean - target) * Math.exp(-dt * 9);
  return Math.abs(next) < 0.0001 ? 0 : next;
}

export const shotOffset = (lean) => lean * (3.5 * Math.PI / 180);

export function cameraTilt(lean, aspect) {
  const roll = lean * (5 * Math.PI / 180);
  // Cover all four screen corners while rotating the world behind the fixed HUD.
  const scale = Math.cos(roll) + aspect * Math.abs(Math.sin(roll));
  return { roll, scale };
}
