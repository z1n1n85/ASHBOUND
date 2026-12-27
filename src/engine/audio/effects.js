import { floor } from "../../shared/math.js";

export function tone(context, output, freq, d, type = "sine", vol = 0.09, end = freq) {
  if (!context || context.state !== "running") return;
  let c = context,
    o = c.createOscillator(),
    a = c.createGain(),
    tm = c.currentTime;
  o.type = type;
  o.frequency.setValueAtTime(freq, tm);
  o.frequency.exponentialRampToValueAtTime(end, tm + d);
  a.gain.setValueAtTime(vol, tm);
  a.gain.exponentialRampToValueAtTime(0.0001, tm + d);
  o.connect(a);
  a.connect(output);
  o.start();
  o.stop(tm + d);
}
export function noiseBurst(context, output, d, vol) {
  if (!context || context.state !== "running") return;
  let c = context,
    b = c.createBuffer(1, floor(c.sampleRate * d), c.sampleRate),
    s = b.getChannelData(0),
    o = c.createBufferSource();
  for (let i = 0; i < s.length; i++) s[i] = (Math.random() * 2 - 1) * vol * (1 - i / s.length) ** 3;
  o.buffer = b;
  o.connect(output);
  o.start();
}
