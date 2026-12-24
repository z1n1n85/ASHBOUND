import { H, W } from "../../generation/artwork/world.js";
import { min } from "../../shared/math.js";
import { sceneState } from "./scene.js";

function tint(pixel, light, haze) {
  let r = (pixel & 255) * light + sceneState.fog[0] * haze,
    b = ((pixel >> 16) & 255) * light + sceneState.fog[2] * haze,
    a = ((pixel >> 8) & 255) * light + sceneState.fog[1] * haze;
  return (255 << 24) | (min(b, 255) << 16) | (min(a, 255) << 8) | min(r, 255);
}

const depthMap = new Float32Array(W * H);

export { depthMap, tint };
