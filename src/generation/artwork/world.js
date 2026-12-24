import { tileset } from "./load.js";
import { canvas } from "../../engine/rendering/canvas.js";
import { grad, noise, path, rect } from "../../engine/rendering/draw.js";
import { TAU, clamp, floor, sin } from "../../shared/math.js";
import { rng } from "../../shared/random.js";
import { sceneState } from "../../features/world/scene.js";

const themes = [
  {
    name: "Затонувший склеп",
    sky: ["#12151d", "#283240", "#465763", "#8b9082"],
    fog: [73, 83, 89],
    trim: "#3d5058",
    wall: "#445059",
    lamp: "#879b87",
  },
  {
    name: "Терновая застава",
    sky: ["#12151d", "#1c293a", "#394962", "#8294a2"],
    fog: [67, 79, 103],
    trim: "#364257",
    wall: "#48556a",
    lamp: "#78a6af",
  },
  {
    name: "Зубцы пепла",
    sky: ["#12151d", "#342d2e", "#603933", "#a28661"],
    fog: [98, 69, 63],
    trim: "#60433d",
    wall: "#493e39",
    lamp: "#b98a60",
  },
];
const W = 512,
  H = 288,
  view = canvas(W, H),
  v = view.getContext("2d", { willReadFrequently: true }),
  frame = v.createImageData(W, H),
  buf = new Uint32Array(frame.data.buffer),
  zBuf = new Float32Array(W);

const heavens = [];
function worldArt(stage) {
  const th = themes[stage],
    r = rng(711 + stage),
    n = (m) => floor(r() * m);
  sceneState.fog = th.fog;
  sceneState.tex = [];
  for (let j of [12, 14, 0, 1, 2, 3, 4, 5, 6, 7]) sceneState.tex.push(tileset[j]);
  if (stage === 0) {
    sceneState.skyData = null;
    return;
  }
  sceneState.sky = canvas(1800, 240);
  let c = sceneState.sky.getContext("2d", { willReadFrequently: true }),
    b = (...args) => rect(...args, c);
  b(0, 0, 1800, 240, grad(c, 0, 210, th.sky));

  for (let j = 0; j < 850; j++) b(n(1800), n(188), 1 + n(2), 1, "#e1ffe4aa");
  for (let x = 135; x < 1800; x += 450) {
    let y = 135 + n(22);
    c.fillStyle = ["#b4b7a3", "#94a8ba", "#c29e7f"][stage];
    c.beginPath();
    c.arc(x, y, 46, 0, TAU);
    c.fill();
    c.save();
    c.clip();
    for (let j = 0; j < 68; j++) b(x + n(96) - 48, y + n(92) - 46, n(33), n(5), "#17444530");
    if (stage === 2) {
      c.fillStyle = "#2e1326";
      c.beginPath();
      c.arc(x, y - 4, 43, 0, TAU);
      c.fill();
    }
    c.restore();
    c.strokeStyle = "#b4b5ac66";
    c.lineWidth = 2;
    c.beginPath();
    c.ellipse(x, y, 88, 9, -0.35, 0, TAU);
    c.stroke();
  }
  for (let j = 0; j < 34; j++) {
    let x = n(1800),
      y = 100 + n(94),
      w = 6 + n(12);
    b(x, y, w, w * 2, "#0e212c");
    b(x, y, w, 2, "#84aa55");
    b(x + w / 2, y + 5, 1, 7, th.lamp);
    for (let i = 0; i < 6; i++) b(x + n(w), y + w * 2, 1, n(14), "#0c2527");
  }
  for (let l = 0; l < 3; l++) {
    let h = 0,
      col = ["#2933428f", "#1c222fcc", "#12151d"][l];
    for (let x = 0; x < 1800; x++) {
      h = clamp(h + (r() - 0.5) * 5, -12, 12);
      let y = 183 + 14 * l + sin(x * 0.033) * 10 + sin(x * 0.012) * 12 + h;
      b(x, y, 1, 240 - y, col);
      if (r() < 0.054) {
        let w = 8 + n(40);
        b(x, y - w, 2, w + 5, col);
        for (let z = 0; z < w; z += 5)
          path(
            [x + 1, y - w + z - 6, x - 3 - z * 0.22, y - w + z + 7, x + 4 + z * 0.22, y - w + z + 7],
            col,
            c,
          );
      }
    }
  }

  noise(c, 1800, 240, 12, r);
  sceneState.skyData = new Uint32Array(c.getImageData(0, 0, 1800, 240).data.buffer);
}

// Small pixel sprites are drawn in mirrored halves, with separate walking frames.

export { H, W, buf, frame, heavens, themes, v, view, worldArt, zBuf };
