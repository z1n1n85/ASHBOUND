import { canvas } from "../../engine/rendering/canvas.js";
import { ice, ink, gold, red } from "../../engine/rendering/draw.js";
import { idlePose, gaze } from "../../features/enemies/warden-motion.js";

// Native sprite coordinates. Torso joints hide below overlapping plates.
// Separate the chain at the fist so the bell and censer pivot as rigid pendulums.
const joints = [
  { seam: 53, arm: [0, 29], pivot: [25, 74], pendant: [17, 75, 15, 31] },
  { seam: 38 },
  { seam: 46, arm: [44, 66], pivot: [54, 65], pendant: [45, 66, 19, 30] },
];
const rigs = new WeakMap();

function layer(w, h) {
  const ctx = canvas(w, h).getContext("2d");
  ctx.imageSmoothingEnabled = false;
  return ctx;
}
function makeRig(art, figure) {
  const { width: w, height: h } = art,
    joint = joints[figure];
  const upper = layer(w, h),
    base = layer(w, h),
    frame = layer(w, h);
  base.drawImage(art, 0, 0);
  let weight;
  if (joint.pendant) {
    const [x, y, a, b] = joint.pendant;
    weight = layer(a, b);
    weight.drawImage(art, x, y, a, b, 0, 0, a, b);
    base.clearRect(x, y, a, b);
  }
  const { seam, arm } = joint;
  upper.drawImage(base.canvas, 0, 0, w, seam, 0, 0, w, seam);
  base.clearRect(0, 0, w, seam - 2);
  if (arm) {
    let [left, right] = arm;
    upper.drawImage(
      art,
      left,
      seam,
      right - left,
      joint.pivot[1] - seam + 1,
      left,
      seam,
      right - left,
      joint.pivot[1] - seam + 1,
    );
    base.clearRect(left, seam - 2, right - left, joint.pivot[1] - seam + 3);
  }
  const heads = Array.from({ length: 7 }, (_, i) => helmet(upper.canvas, figure, i - 3));
  const rig = { base, frame, weight, joint, heads };
  rigs.set(art, rig);
  return rig;
}

// The bell-ringer's peak and beak are in profile. An additional frontal
// sprite bridges both profiles, preserving the holes in the face guard.
const front = [
  "      1223321      ",
  "    12334444321    ",
  "   1233344454321   ",
  "  123333445543321  ",
  " 12222333343332221 ",
  "1233444445554433221",
  "0000000000000000000",
  "  101233444332101  ",
  "  101200430032101  ",
  "  101200430032101  ",
  "  101233443332101  ",
  "  101200430032101  ",
  "  101200430032101  ",
  "  101233443332101  ",
  "   0120043003210   ",
  "    12004300321    ",
  "     123443321     ",
  "       14431       ",
  "         4         ",
];
const steel = [ink, "#1e1f29", "#354256", "#586b80", "#8a969f", "#c9aa78"];
function helmet(original, figure, turn) {
  const ctx = layer(original.width, original.height);
  ctx.drawImage(original, 0, 0);
  function bar(x, y, w, h, color) {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, w, h);
  }
  if (figure === 0) {
    // Preserve the backpack silhouette behind the helmet.
    ctx.clearRect(29, 11, 18, 16);
    ctx.clearRect(47, 15, 10, 5);
    ctx.clearRect(47, 20, 4, 9);
    // Continue the three aerials behind the head when the peak turns away.
    for (let y = 11; y < 30; y++) {
      for (const [x0, slope] of [
        [52, 0.36],
        [59, 0.41],
        [68, 0.58],
      ]) {
        const x = Math.round(x0 - y * slope);
        bar(x - 1, y, 3, 1, "#382e30");
        bar(x, y, 1, 1, "#584941");
      }
    }
    bar(35, 21, 13, 9, ink);
    bar(37, 28, 8, 2, "#382e30");
    if (Math.abs(turn) >= 2) {
      ctx.save();
      if (turn < 0) {
        ctx.translate(84, 0);
        ctx.scale(-1, 1);
      }
      ctx.translate(Math.abs(turn) - 3, 0);
      for (const [x, y, w, h] of [
        [30, 11, 17, 16],
        [47, 15, 10, 5],
        [47, 20, 4, 9],
        [45, 27, 6, 2],
      ])
        ctx.drawImage(original, x, y, w, h, x, y, w, h);
      ctx.restore();
    } else {
      front.forEach((s, y) => {
        for (let x = 0; x < s.length; x++)
          if (s[x] !== " ") bar(x + 32 + turn, y + 11, 1, 1, steel[+s[x]]);
      });
      bar(35 + turn, 15, 3, 1, ice);
    }
  } else if (figure === 1) {
    // Turn the cylindrical crown and move the optics along its curved visor.
    const offset = Math.round(turn * 0.5);
    ctx.clearRect(32, 2, 15, 19);
    bar(34, 15, 12, 6, ink);
    ctx.drawImage(original, 32, 2, 15, 19, 32 + offset, 2, 15, 19);
    const mid = 39 + turn;
    bar(33 + offset, 11, 14, 4, ink);
    for (const x of [mid - 4, mid + 2]) {
      bar(x, 12, 2, 2, red);
      bar(x + 1, 12, 1, 1, "#f8ae42");
    }
    for (let y = 16; y < 21; y += 2)
      for (let x = 34; x < 46; x += 3) bar(x + offset + ((turn + 3) % 3), y, 1, 1, ink);
  } else {
    const offset = Math.round(turn * 0.65);
    ctx.clearRect(12, 4, 38, 16);
    ctx.drawImage(original, 12, 4, 38, 16, 12 + offset, 4, 38, 16);
    bar(30 + offset, 16, 10, 3, ink);
    bar(31 + turn, 17, 7, 1, gold);
  }
  return ctx.canvas;
}

export function wardenFrame(warden, player, time, art) {
  const { figure } = warden;
  const rig = rigs.get(art) ?? makeRig(art, figure);
  const { base, frame, weight, joint, heads } = rig;
  const turn = gaze(warden, player, time);
  const { lift, swing } = idlePose(figure, time);
  const key = (turn + 3) * 39 + lift * 13 + swing;
  if (key === rig.key) return frame.canvas;
  rig.key = key;
  frame.clearRect(0, 0, art.width, art.height);
  frame.drawImage(base.canvas, 0, 0);
  frame.drawImage(heads[turn + 3], 0, -lift);
  if (weight) {
    const [x, y] = joint.pivot,
      [left, top] = joint.pendant;
    frame.save();
    frame.translate(x, y - lift);
    frame.rotate(swing * (figure === 0 ? 0.025 : 0.019));
    frame.drawImage(weight.canvas, left - x, top - y);
    frame.restore();
  }
  return frame.canvas;
}
