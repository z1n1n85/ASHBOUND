import { rng } from "../../shared/random.js";

// "Зола на струнах" — drop D, 16 bars, 136.36 BPM. Each tuple is
// [sixteenth, fret, duration in sixteenths]. Short strokes are palm muted.
const verse = [
  [
    [0, 0, 2.6],
    [3, 0, 0.81],
    [4, 0, 0.8],
    [6, 3, 1.8],
    [8, 0, 0.85],
    [10, 0, 0.84],
    [11, 5, 2.45],
    [14, 3, 1.8],
  ],
  [
    [0, 0, 1.8],
    [2, 0, 0.84],
    [3, 0, 0.74],
    [5, 6, 1.5],
    [7, 5, 2.7],
    [10, 0, 0.88],
    [12, 3, 1.42],
    [14, 1, 1.65],
  ],
  [
    [0, 0, 2.6],
    [3, 0, 0.81],
    [4, 0, 0.8],
    [6, 3, 1.8],
    [8, 0, 0.85],
    [10, 0, 0.84],
    [11, 5, 2],
    [13, 7, 2.8],
  ],
  [
    [0, 8, 3.8],
    [4, 8, 1.6],
    [6, 7, 2.7],
    [9, 5, 1.65],
    [11, 3, 1.6],
    [13, 1, 1.45],
    [15, 0, 0.78],
  ],
];
const rate = 24000,
  step = 2640,
  length = step * 256;
const { sin, PI, exp, min, round, abs } = Math;
const pitch = (key) => 440 * 2 ** ((key - 69) / 12);
const clip = (x) => x / (1 + abs(x));

// A plucked string with a pick-position notch, a short pitch droop and
// partials that decay at different rates. Saturate all three strings together.
function guitar(key, duration, side, random, lead = false) {
  const count = round(duration * step),
    muted = duration <= 1;
  const dry = new Float32Array(count);
  for (const interval of lead ? [0] : [0, 7, 12]) {
    const hz = pitch(key + interval + (side ? 0.043 : -0.041) + random() * 0.026);
    const start = interval ? round((interval / 7) * rate * 0.0025) : 0;
    const pick = 0.17 + random() * 0.12;
    const harmonics = min(17, Math.floor(6400 / hz));
    // Sum damped partials by recurrence, avoiding a sine per sample.
    for (let h = 1; h <= harmonics; h++) {
      const decay = exp(-(h * (muted ? 2.8 : 1.55) + (muted ? 28 : 1.75)) / rate);
      const freq = (2 * PI * hz * h * (1 + 0.000036 * h * h)) / rate;
      let a = (sin(PI * h * pick) / h) * (interval ? 0.68 : 1),
        b = 0;
      const cosStep = Math.cos(freq) * decay,
        sinStep = sin(freq) * decay;
      for (let i = start; i < count; i++) {
        dry[i] += b;
        const next = a * cosStep - b * sinStep;
        b = b * cosStep + a * sinStep;
        a = next;
      }
    }
  }
  const out = new Float32Array(count);
  let low = 0,
    cab = 0,
    cone = 0,
    body = 0,
    phase = 0;
  for (let i = 0; i < count; i++) {
    const t = i / rate;
    phase += 1 + 0.02 * exp(-t * 65) + (lead ? 0.006 * sin(34 * t) : 0);
    if (phase >= count - 1) break;
    const index = Math.floor(phase),
      fraction = phase % 1;
    const v =
      dry[index] * (1 - fraction) + dry[index + 1] * fraction + (random() - 0.5) * 0.24 * exp(-t * 360);
    low += 0.032 * (v - low);
    const drive = clip(17 * (v - 0.97 * low));
    cab += 0.6 * (drive - cab);
    cone += 0.54 * (cab - cone);
    body += 0.1 * (cone - body);
    out[i] = (cone - 0.68 * body) * min(1, i / 29, (count - phase) / 300);
  }
  return out;
}
function bass(key, duration) {
  const f = (2 * PI * pitch(key)) / rate;
  const out = new Float32Array(round(step * duration));
  for (let i = 0; i < out.length; i++) {
    const a = i * f;
    out[i] =
      clip(1.7 * sin(a) + 0.72 * sin(2 * a) + 0.34 * sin(3 * a)) *
      min(1, i / 58, (out.length - i) / 240);
  }
  return out;
}
function drum(kind, random) {
  const duration = { kick: 0.36, snare: 0.32, hat: 0.085, open: 0.39, crash: 1.85, tom: 0.4 }[kind];
  const out = new Float32Array(round(rate * duration));
  let prev = 0,
    low = 0,
    ring = 0;
  for (let i = 0; i < out.length; i++) {
    const t = i / rate,
      n = random() * 2 - 1;
    low += 0.43 * (n - low);
    const high = n - prev;
    prev = n;
    let v;
    if (kind === "kick") {
      v = sin(2 * PI * (51 * t + 2.7 * (1 - exp(-68 * t)))) * exp(-14 * t) + n * 0.53 * exp(-340 * t);
    } else if (kind === "snare") {
      v = (1.1 * sin(t * 1190) + 0.39 * sin(t * 1980)) * exp(-32 * t) + (n - 0.28 * low) * exp(-20 * t);
    } else if (kind === "tom") {
      v = sin(2 * PI * (102 * t + 0.85 * (1 - exp(-50 * t)))) * exp(-11 * t) + n * 0.34 * exp(-55 * t);
    } else {
      ring = 0.67 * ring + high;
      v = (high * 0.53 + ring * 0.35) * exp((-5 * t) / duration);
    }
    out[i] = v * min(1, i / 6, (out.length - i) / 80);
  }
  return out;
}

// Yield between bars to keep loading responsive. Only the finished stereo loop is kept.
export function* battleScore() {
  const random = rng(7709);
  const channels = [new Float32Array(length), new Float32Array(length)];
  const kit = new Map(),
    notes = new Map();
  function mix(at, sample, gain, pan = 0) {
    const start = round(step * at),
      l = gain * (1 - pan),
      r = gain * (1 + pan);
    for (let i = 0; i < sample.length; i++) {
      const j = (start + i) % length;
      channels[0][j] += l * sample[i];
      channels[1][j] += r * sample[i];
    }
  }
  function hit(at, kind, gain, pan = 0) {
    if (!kit.has(kind)) kit.set(kind, drum(kind, random));
    mix(at, kit.get(kind), gain * (0.96 + random() * 0.08), pan);
  }
  function strings(at, key, duration, lead = false) {
    for (let side = 0; side < 2; side++) {
      const id = [key, duration, side, lead].join("/");
      if (!notes.has(id)) notes.set(id, guitar(key, duration, side, random, lead));
      const sound = notes.get(id);
      if (lead) {
        mix(at, sound, 0.119, -0.15);
        mix(at + 3, sound, 0.044, 0.48);
        break;
      }
      mix(at + side * 0.086, sound, 0.169, side ? 0.74 : -0.74);
    }
  }
  for (let bar = 0; bar < 16; bar++) {
    const at = bar * 16,
      hook = bar >= 8 && bar < 12,
      fill = bar % 4 === 3;
    const root = [8, 3, 10, 5][bar % 4];
    const pattern = hook
      ? [
          [0, root, 5.8],
          [6, root, 2.7],
          [9, root, 2.7],
          [12, root, 3.8],
        ]
      : verse[bar % 4];
    for (const [beat, fret, duration] of pattern) {
      strings(at + beat, 38 + fret, duration);
      mix(at + beat, bass(26 + fret, duration), 0.17);
    }
    if (hook || bar === 5 || bar === 13) {
      const phrase = hook
        ? [
            [69, 65, 62],
            [67, 65, 60],
            [72, 69, 67],
            [65, 64, 61],
          ][bar % 4]
        : [62, 65, 67];
      phrase.forEach((key, i) => strings(at + [0, 6, 11][i], key, [5.7, 4.7, 4.3][i], true));
    }
    for (const i of hook
      ? [0, 3, 6, 8, 11, 14]
      : bar % 2
        ? [0, 2, 5, 7, 10, 14]
        : [0, 3, 6, 8, 10, 11, 14])
      hit(at + i, "kick", 0.4);
    for (const i of [4, 12]) hit(at + i + 0.034, "snare", 0.272);
    if (bar % 2 === 0) hit(at + 15, "snare", 0.072);
    for (let i = 0; i < 16; i += 2) {
      if (fill && i >= 12) continue;
      hit(at + i, i === 14 || hook ? "open" : "hat", i % 4 ? 0.087 : 0.115, -0.26);
    }
    if (bar % 4 === 0 || bar === 10) hit(at, "crash", 0.18, bar % 8 ? 0.35 : -0.35);
    if (fill) {
      hit(at + 13, "snare", 0.21);
      hit(at + 14, "tom", 0.23, 0.2);
      hit(at + 15, "tom", 0.28, 0.45);
    }
    yield;
  }
  for (const channel of channels) {
    const dry = channel.slice();
    for (let i = 0; i < length; i++) {
      const room = 0.11 * dry[(i + length - 613) % length] + 0.065 * dry[(i + length - 1121) % length];
      channel[i] = 0.8 * clip(1.62 * (dry[i] + room));
    }
    yield;
  }
  return { rate, channels };
}
