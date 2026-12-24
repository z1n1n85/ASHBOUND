import { canvas } from "../../engine/rendering/canvas.js";

// A two-ink, 96 × 112 transmission. Eye sockets, jaw, brow and headgear are
// individual to each keeper. Draw new expressions directly on the pixel grid.
const profiles = [
  // jaw width, eye spacing, eye tilt, nose length, lip curve, headdress, implant
  [32, 16, -0.19, 1, 3, 1, 1],
  [29, 17, 0.18, 4, 0, 3, 3],
  [35, 14, -0.12, 2, -3, 2, 2],
  [26, 16, 0.22, 6, 2, 4, 4],
  [36, 17, -0.22, 0, -1, 5, 0],
  [39, 16, 0.08, 4, -3, 0, 1],
  [33, 14, -0.25, 4, -4, 2, 5],
  [28, 15, 0.07, -1, 5, 5, 3],
  [31, 17, 0.16, 2, 1, 1, 4],
  [40, 15, -0.15, 5, -4, 0, 2],
  [27, 14, 0.25, 6, 2, 3, 1],
  [32, 18, -0.16, 1, 4, 4, 3],
  [35, 16, 0.23, 5, -2, 2, 0],
  [28, 15, -0.21, 0, 2, 1, 5],
  [36, 18, 0.06, 2, -4, 3, 2],
  [34, 15, 0.11, 4, 5, 4, 0],
  [30, 14, -0.15, 3, 1, 0, 4],
  [27, 17, 0.2, 5, 0, 5, 5],
];
const screen = canvas(96, 112),
  c = screen.getContext("2d", { willReadFrequently: true });
const small = canvas(42, 50),
  signal = small.getContext("2d", { willReadFrequently: true });
const dither = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
let frameKey;
function tone(value) {
  return "rgb(" + value + "," + value + "," + value + ")";
}
function oval(x, y, w, h, t, angle = 0) {
  c.fillStyle = tone(t);
  c.beginPath();
  c.ellipse(x, y, w, h, angle, 0, 2 * Math.PI);
  c.fill();
}
function shape(d, t, width = 0) {
  const p = new Path2D(d);
  if (width) {
    c.strokeStyle = tone(t);
    c.lineWidth = width;
    c.stroke(p);
  } else {
    c.fillStyle = tone(t);
    c.fill(p);
  }
}
function lens(x, y, r) {
  for (const [scale, color] of [
    [1.14, 0],
    [1, 180],
    [0.88, 18],
    [0.69, 230],
    [0.58, 0],
    [0.26, 255],
  ])
    oval(x, y, r * scale, r * scale, color);
  oval(x - 2, y - 2, 1, 1, 250);
}
function face(id, blink, gaze, speech, emotion, miniature) {
  const [jaw, space, tilt, long, curve, hood, mod] = profiles[id];
  c.fillStyle = "black";
  c.fillRect(0, 0, 96, 112);
  c.save();
  c.translate(48, 0);
  c.scale(jaw / 33, 1);
  // Underlighting falls off into black above the brow.
  const light = c.createLinearGradient(0, 16, 0, 104);
  for (const [x, v] of [
    [0, 0],
    [0.25, 67],
    [0.39, 26],
    [0.57, 128],
    [0.8, 253],
    [1, 195],
  ])
    light.addColorStop(x, tone(v));
  c.fillStyle = light;
  c.fill(
    new Path2D(
      "M0 5 Q35 5 35 45 L32 70 L24 90 Q15 103 0 104 Q-15 103 -24 90 L-32 70 L-35 45 Q-35 5 0 5",
    ),
  );
  for (const side of [-1, 1]) {
    c.save();
    c.scale(side, 1);
    shape("M33 45 L30 71 L19 92 L9 98 L20 80 L25 64 L14 57 Z", id % 3 === 0 ? 65 : 165);
    shape("M12 53 Q23 60 32 48 L29 58 L20 68 Q21 61 12 53", id % 4 === 0 ? 125 : 205);
    shape("M8 60 Q19 68 22 78 Q15 67 4 65Z", 22);
    shape("M29 60 Q21 68 23 78 L17 90 L28 77Z", 239);
    shape("M2 32 Q13 22 32 31 L29 43 Q22 55 6 50Z", 0);
    shape("M4 35 Q9 23 30 29 Q13 27 4 35", 180);
    shape("M7 46 Q17 53 27 45 Q19 57 7 46", 154);
    shape("M6 48 L8 55 L14 59 L5 57 L2 41Z", 95);
    if (id % 2) shape("M29 57 L24 69 L25 83 M26 55 L21 64", 15, 1);
    c.restore();
  }
  oval(0, 92, 14, 7, 122);
  oval(0, 94, 12, 6, 243);
  if ([1, 5, 9, 12, 15].includes(id)) {
    shape("M-26 77 Q-18 104 0 95 Q15 102 25 79 L21 98 L3 110 L-15 104Z", 30);
    for (let i = -6; i <= 6; i++)
      shape("M" + i * 3 + " " + (93 - Math.abs(i)) + " l2 " + (16 - Math.abs(i)), i % 2 ? 175 : 70, 1);
  }
  c.restore();
  // Lids close over the iris. The gaze moves in discrete saccades.
  for (const side of [-1, 1]) {
    c.save();
    c.translate(48 + space * side, 40 + (side === 1 ? (id % 3) - 1 : 0));
    c.rotate(side * tilt);
    oval(0, 0, 13, 9, 0);
    const height = ([5, 4, 7, 5, 6, 3, 5, 8, 4, 3, 5, 7, 4, 6, 3, 7, 5, 4][id] + emotion) * (1 - blink);
    oval(0, 1, 10.6, height + 0.6, 230);
    if (height > 0.8) {
      c.save();
      c.clip();
      oval(gaze, -1, id % 3 === 0 ? 7.2 : id % 3 === 1 ? 4.6 : 6.1, 7.6, 0);
      oval(gaze + 2, -3, 1.3, 1.4, 255);
      if (mod === 0) oval(gaze, 0, 1.4, 1.7, 210);
      c.restore();
    }
    if (blink > 0.5) oval(0, -2, 10, 2, 0);
    c.restore();
  }
  c.save();
  c.translate(48, 59 + long);
  c.scale(jaw / 33, 1);
  shape("M-3 -18 L-6 -5 L-10 0 L-7 4 L-3 3 L0 5 L4 3 L8 4 L10 0 L4 -7 L2 -20Z", 205);
  shape("M-3 -17 L-5 -3 L-1 -5 L6 -2 L2 -16Z", 50);
  oval(0, -1, 5, 3, 255);
  oval(-6, 2, 3, 1.9, 0, 0.4);
  oval(6, 2, 3, 1.9, 0, -0.4);
  shape("M-3 4 L0 6 L3 4 L2 11 L-2 11Z", 0);
  c.restore();
  const lip = curve + emotion * 3,
    lipWidth = 14 + (id % 5) * 2;
  c.save();
  c.translate(48, 75 + long * 0.55);
  c.scale(lipWidth / 19, 1);
  oval(0, 9 + speech, 14, 3, 32);
  shape("M-20 1 Q-7 -8 0 -4 Q8 -7 20 1 L0 5Z", 114);
  shape("M-19 " + -lip + " Q0 -3 19 " + -lip + " Q0 " + (7 + speech * 2) + " -19 " + -lip, 0);
  if (speech > 1 || mod === 3) for (let i = -4; i <= 4; i++) oval(i * 2.35, -1, 0.83, 1.2, 190);
  shape(
    "M-15 " +
      (2 - lip) +
      " Q0 " +
      (10 + 2 * speech) +
      " 15 " +
      (2 - lip) +
      " Q0 " +
      (14 + 2 * speech) +
      " -15 " +
      (2 - lip),
    213,
  );
  c.restore();
  // Each mask is built from a different pair of ceremonial and industrial parts.
  for (const s of [-1, 1]) {
    c.save();
    c.translate(48, 0);
    c.scale(s, 1);
    if (hood === 0) {
      shape("M0 8 L29 12 L42 32 L38 68 L31 50 L30 29 L0 24Z", 65);
      shape("M0 25 L32 28 L39 39 M6 21L31 23", 225, 1.6);
      lens(36, 31, 5);
    } else if (hood === 1) {
      shape("M0 4 Q43 2 44 61 L30 87 L36 41 Q30 16 0 17", 100);
      shape("M0 10 Q44 12 36 65 L26 91", 227, 2);
      for (let i = 0; i < 4; i++) oval(36 - i * 2, 69 + i * 6, 1.4, 2.4, 210);
    } else if (hood === 2) {
      shape("M0 24 L16 14 L33 6 L29 28 L42 36 L36 82 L27 85 L33 42 L23 24Z", 163);
      shape("M0 30 L23 20 L28 9 M35 42 L33 77", 0, 3);
    } else if (hood === 3) {
      for (let j = 0; j < 4; j++)
        shape("M" + j * 5 + " 25 Q40 " + (j * 4 - 7) + " " + (37 + j * 2) + " 66", 65 + j * 34, 2);
      lens(36, 54, 6);
    } else if (hood === 4) {
      for (let j = 0; j < 5; j++)
        shape("M" + j * 6 + " 24 l4 -" + (23 - j * 3) + " l2 " + (24 - j * 3) + "Z", 185);
      shape("M0 29 L31 20 L36 42", 241, 1.5);
    } else {
      shape("M0 10 Q45 -3 41 59 L28 100 L32 53 Q35 21 0 26", 52);
      for (let j = 0; j < 4; j++)
        shape("M" + (32 + j * 3) + " 45 L" + (28 + j * 3) + " " + (85 + j * 5), 192, 1);
    }
    c.restore();
  }
  if (mod === 1) lens(48 - space, 40, 12);
  if (mod === 2) {
    shape("M17 51 L20 80 L41 101 M78 50 L75 82 L55 101", 0, 5);
    for (let i = 0; i < 6; i++) {
      oval(19 + i * 0.4, 53 + i * 5, 2, 1, 216);
      oval(77 - i * 0.4, 53 + i * 5, 2, 1, 216);
    }
    lens(30, 90, 7);
    lens(66, 90, 7);
  }
  if (mod === 3) for (let j = 0; j < 5; j++) shape("M" + (34 + j * 7) + " 70 l2 12", 10, 1.5);
  if (mod === 4) lens(48, 22, 8);
  if (mod === 5) shape("M60 13 L69 46 L61 60 L66 76 M57 13 L65 46 L59 60", 0, 2);
  if (mod === 0) for (let j = 0; j < 5; j++) oval(48, 10 + 4 * j, 1.5, 1.6, 250);
  if ([0, 4, 7, 8, 11, 13, 16].includes(id)) {
    for (const s of [-1, 1]) {
      c.save();
      c.translate(48, 0);
      c.scale(s, 1);
      const length = (id % 3) * 8 + 9;
      shape("M34 31 Q42 47 36 68 L42 " + (74 + length) + " Q27 80 32 55Z", 0);
      shape("M34 30 Q43 50 36 65 L39 " + (71 + length), 148, 1.5);
      oval(39, 73 + length, 2, 4, 215);
      c.restore();
    }
  }
  if (id === 4 || id === 7) shape("M14 30 Q49 12 81 30 Q40 -13 14 30", 99);
  if (id === 12 || id === 6) shape("M12 31 L29 33 L48 57 L18 44Z", 0);
  if (id === 11 || id === 17)
    for (let i = -2; i <= 2; i++) shape("M" + (48 + i * 4) + " 88 l-1 14", 0, 2);
  // Reduce the grayscale image first. Resizing an already dithered face erases the shadows.
  const target = miniature ? signal : c;
  const { width, height } = target.canvas;
  if (miniature) signal.drawImage(screen, 0, 0, width, height);
  const image = target.getImageData(0, 0, width, height),
    data = image.data;
  for (let i = 0; i < data.length; i += 4) {
    const x = (i / 4) % width,
      y = Math.floor(i / (4 * width));
    const v = data[i] > 9 + 15 * dither[(y % 4) * 4 + (x % 4)];
    data[i] = v ? 238 : 10;
    data[i + 1] = v ? 230 : 11;
    data[i + 2] = v ? 210 : 16;
  }
  target.putImageData(image, 0, 0);
}
export function portrait(id, time, emotion = 0, miniature = false) {
  const cycle = (time + id * 0.43) % (3.6 + (id % 4) * 0.25);
  const blink = cycle < 0.23 ? Math.sin((cycle * Math.PI) / 0.23) : 0;
  const gaze = [0, 0, 2, 2, 0, -2, 0][Math.floor(time * 1.6 + id) % 7];
  const speech = time < 3.6 ? [0, 2, 4, 1, 0, 3, 0, 1, 3, 2, 0][Math.floor(time * 9) % 11] : 0;
  const key = [id, blink, gaze, speech, emotion, miniature].join("/");
  if (frameKey !== key) {
    face(id, blink, gaze, speech, emotion, miniature);
    frameKey = key;
  }
  return miniature ? small : screen;
}
