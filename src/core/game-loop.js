import { clamp } from "../shared/math.js";
import { update } from "./simulation.js";
import { drawFrame } from "../ui/frame.js";

let lastFrame = 0;
export function loop(now) {
  const dt = clamp((now - lastFrame) / 1000, 0, 0.065);
  lastFrame = now;
  update(dt);
  drawFrame(dt);
  requestAnimationFrame(loop);
}
