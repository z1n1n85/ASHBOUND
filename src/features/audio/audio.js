import { playState } from "../player/play.js";
import { TAU, abs, floor, min, round, sin } from "../../shared/math.js";
import { rng } from "../../shared/random.js";
import { deviceState } from "../player/device.js";
import { menuState } from "../../ui/menu.js";
import { soundState } from "../../core/state/sound.js";

import { ambience, musicId, stepSeconds } from "./ambience.js";

import { battleScore } from "./battle.js";

// Render in small batches during asset loading, before the first shot.
export async function warmBattleMusic() {
  if (!window.AudioContext) return;
  const score = battleScore();
  let segment = score.next();
  while (!segment.done) {
    await new Promise((resolve) => setTimeout(resolve, 0));
    segment = score.next();
  }
  const { rate, channels } = segment.value;
  const buffer = new AudioBuffer({ numberOfChannels: 2, length: channels[0].length, sampleRate: rate });
  channels.forEach((samples, i) => buffer.copyToChannel(samples, i));
  soundState.scores[1] = buffer;
}
// The four ambient scores share the same eight-bit instrument bank.
function compose(id) {
  const rate = 16000,
    step = stepSeconds[id],
    n = rate * step * 128,
    track = new Float32Array(n),
    random = rng(945);
  const wave = Array.from({ length: 4 }, (_, k) =>
    Float32Array.from({ length: 256 }, (_, i) => {
      let x = i / 256,
        a = sin(TAU * x),
        b = 1 - 4 * abs(x - 0.5);
      return (
        round(
          127 *
            [
              0.72 * a + 0.28 * b,
              b,
              0.54 * b + 0.28 * (x < 0.25 ? 1 : -0.333) + 0.18 * a,
              0.66 * a + 0.21 * sin(TAU * x * 3) + 0.13 * sin(TAU * x * 5),
            ][k],
        ) / 127
      );
    }),
  );
  function note(at, key, len, amp, tone = 0, attack = 0.012) {
    let start = round(at * step * rate),
      count = round(len * step * rate),
      inc = (440 * 2 ** ((key - 69) / 12) * 256) / rate,
      tab = wave[tone];
    for (let i = 0; i < count; i++) {
      let f = i / count,
        env = min(1, i / (rate * attack)) * (1 - f);
      track[(start + i) % n] += amp * env * (tone === 3 ? env : 1) * tab[floor(i * inc) & 255];
    }
  }
  function drum(at, type) {
    let s = at * step * rate,
      phase = 0,
      count = [4080, 2480, 890][type],
      last = 0;
    for (let i = 0; i < count; i++) {
      let f = i / count,
        r = random() * 2 - 1;
      phase += ((52 + 107 * (1 - f) ** 8) * TAU) / rate;
      let val =
        type === 0
          ? 0.21 * sin(phase)
          : type === 1
            ? 0.083 * r + 0.047 * sin(i * 0.071)
            : 0.029 * (r - last);
      track[s + i] += val * (1 - f) ** 3;
      last = r;
    }
  }
  let melody = [
    [62, 69, 65, 64],
    [63, 70, 67, 65],
    [62, 57, 60, 53],
    [57, 63, 62, 57],
    [74, 69, 65, 64],
    [70, 67, 63, 58],
    [60, 67, 65, 63],
    [57, 58, 63, 61],
  ];
  for (let j = 0; j < 8; j++) {
    let t = j * 16,
      root = [38, 39, 34, 33, 38, 34, 36, 33][j];
    if (id >= 2) {
      ambience(id, j, t, note, drum);
    } else {
      note(t, root, 21, 0.109, 0, 0.53);
      note(t, root + 7, 19, 0.055, 1, 0.7);
      note(t + 2, root + 12, 15, 0.034, 0, 0.72);
      melody[j].forEach((k, i) => {
        let a = t + [0, 6, 9, 12][i];
        note(a, k, 9, 0.067, 3, 0.014);
        note(a + 0.13, k + 12, 5, 0.016, 1, 0.056);
      });
      if (j % 2 === 0) note(t + 8, 50, 23, 0.031, 2, 1.2);
    }
  }
  let buf = soundState.audioCtx.createBuffer(2, n, rate);
  for (let ch = 0; ch < 2; ch++) {
    let out = buf.getChannelData(ch),
      lag = round(rate * step * (ch ? 2.25 : 1.5)),
      mix = 0.29;
    for (let i = 0; i < n; i++)
      out[i] = track[i] + mix * track[(i + n - lag) % n] + mix * 0.48 * track[(i + n - 3 * lag) % n];
  }
  return buf;
}
function scoreMusic() {
  if (!soundState.audioCtx) return;
  let now = soundState.audioCtx.currentTime,
    id = musicId(
      soundState.enabled &&
        soundState.musicEnabled &&
        !(menuState.mode === "play" && playState.run?.omen === "hush"),
      menuState.mode === "play" && playState.gameTime < playState.run?.combatEnd,
      now,
    );
  if ((soundState.musicVoice?.id ?? -1) === id) return;
  let fade =
    id === 1 || id < 0 ? 0.09 : !soundState.musicVoice || soundState.musicVoice.id === 1 ? 0.85 : 3;
  // A shot or mute can interrupt a long crossfade.
  const tail = soundState.musicTail;
  if (tail && tail.until > now + fade) {
    const gain = tail.amp.gain,
      v = gain.value;
    gain.cancelScheduledValues(now);
    gain.setValueAtTime(v, now);
    gain.linearRampToValueAtTime(0, now + fade);
    tail.src.stop(now + fade + 0.01);
  }
  soundState.musicTail = null;
  if (soundState.musicVoice) {
    let { src, amp } = soundState.musicVoice;
    let volume = amp.gain.value;
    amp.gain.cancelScheduledValues(now);
    amp.gain.setValueAtTime(volume, now);
    amp.gain.linearRampToValueAtTime(0, now + fade);
    src.stop(now + fade + 0.01);
    soundState.musicTail = { src, amp, until: now + fade };
    soundState.musicVoice = null;
  }
  if (id < 0) return;
  let src = soundState.audioCtx.createBufferSource(),
    amp = soundState.audioCtx.createGain();
  src.buffer = soundState.scores[id] ??= compose(id);
  src.loop = true;
  src.connect(amp);
  amp.connect(soundState.master);
  amp.gain.value = 0;
  now = soundState.audioCtx.currentTime;
  amp.gain.setValueAtTime(0, now);
  amp.gain.linearRampToValueAtTime(id === 1 ? 0.74 : 0.67, now + fade);
  src.start(now, id === 1 ? 0 : (now % 180) % src.buffer.duration);
  soundState.musicVoice = { id, src, amp };
}
function initSound() {
  try {
    if (!soundState.audioCtx) {
      const ctx = (soundState.audioCtx = new AudioContext());
      soundState.master = ctx.createGain();
      soundState.master.gain.value = soundState.enabled ? soundState.volume / 100 : 0;
      soundState.master.connect(ctx.destination);
    }
    if (soundState.audioCtx.state === "suspended") soundState.audioCtx.resume().catch(() => {});
  } catch {}
}
function sound(freq, d, type = "sine", vol = 0.09, end = freq) {
  if (!soundState.enabled || !soundState.audioCtx || soundState.audioCtx.state !== "running") return;
  let c = soundState.audioCtx,
    o = c.createOscillator(),
    a = c.createGain(),
    tm = c.currentTime;
  o.type = type;
  o.frequency.setValueAtTime(freq, tm);
  o.frequency.exponentialRampToValueAtTime(end, tm + d);
  a.gain.setValueAtTime(vol, tm);
  a.gain.exponentialRampToValueAtTime(0.0001, tm + d);
  o.connect(a);
  a.connect(soundState.master);
  o.start();
  o.stop(tm + d);
}
function hiss(d, vol) {
  if (!soundState.enabled || !soundState.audioCtx || soundState.audioCtx.state !== "running") return;
  let c = soundState.audioCtx,
    b = c.createBuffer(1, floor(c.sampleRate * d), c.sampleRate),
    s = b.getChannelData(0),
    o = c.createBufferSource();
  for (let i = 0; i < s.length; i++) s[i] = (Math.random() * 2 - 1) * vol * (1 - i / s.length) ** 3;
  o.buffer = b;
  o.connect(soundState.master);
  o.start();
}
function chime() {
  [330, 495, 660].forEach((n, i) => setTimeout(() => sound(n, 0.36, "triangle", 0.14), 90 * i));
}
function rumble(duration, power) {
  try {
    if (deviceState.usingPad)
      deviceState.pad?.vibrationActuator
        ?.playEffect("dual-rumble", { duration, strongMagnitude: power, weakMagnitude: 0.3 })
        .catch(() => {});
  } catch {}
}
export function setVolume(value) {
  if (!Number.isFinite(value)) return;
  const volume = Math.max(0, min(100, round(value)));
  soundState.enabled = volume > 0;
  if (volume) soundState.volume = volume;
  if (soundState.master)
    soundState.master.gain.setTargetAtTime(volume / 100, soundState.audioCtx.currentTime, 0.012);
  scoreMusic();
  try {
    localStorage.setItem("mgSound", soundState.enabled ? "1" : "0");
    localStorage.setItem("ashVolume", soundState.volume);
  } catch {}
}
export function toggleMusic() {
  soundState.musicEnabled = !soundState.musicEnabled;
  scoreMusic();
  try {
    localStorage.setItem("ashMusic", soundState.musicEnabled ? "1" : "0");
  } catch {}
}
function toggleSound() {
  setVolume(soundState.enabled ? 0 : soundState.volume);
  sound(560, 0.13);
}

export { chime, hiss, initSound, rumble, scoreMusic, sound, toggleSound };
