// Blue Rudi's 90s computer voice. eSpeak NG reads the line, then the sound gets
// a warble, a buzz and a doubled copy, and is crushed down to a few bits.
// Change the numbers in VOICE to change how he sounds on the website.
import Engine from "./espeak-ng.js";
import data from "./espeak-data.js";

export const VOICE = { body: "en-us+klatt2", pitch: 76, range: 80, speed: 148, crunch: 0.5, wobble: 0.45, buzz: 0.35 };

let ready;
export function load() {
  return ready ??= (async () => {
    const raw = atob(data), bytes = new Uint8Array(raw.length);
    for (let i = 0; i < raw.length; i++) bytes[i] = raw.charCodeAt(i);
    const m = await Engine({ getPreloadedPackage: () => bytes.buffer });
    return new m.eSpeakNGWorker();
  })();
}

export function crush(x, rate, { crunch, wobble, buzz }) {
  const n = x.length, y = new Float32Array(n), tau = 2 * Math.PI;
  const at = p => { if (p < 0 || p >= n - 1) return 0; const i = Math.floor(p), f = p - i; return x[i] * (1 - f) + x[i + 1] * f; };
  const deep = wobble * rate * 0.0016, mid = rate * 0.0045, sway = wobble * rate * 0.003;
  for (let i = 0; i < n; i++) {
    const t = i / rate;
    const v = at(i - deep * (1 + Math.sin(tau * 6.3 * t)) - deep * 0.6 * (1 + Math.sin(tau * 2.1 * t)));        // pitch warble
    const twin = at(i - mid - sway * (1 + Math.sin(tau * 0.7 * t)));                                              // doubled, drifting copy
    y[i] = (v + twin * (0.25 + 0.6 * wobble)) * (1 - buzz * 0.5 + buzz * 0.5 * Math.sign(Math.sin(tau * 70 * t)) * 0.8); // buzz
  }
  // Low bitrate: muffle, keep only some of the samples, then only some of the volume steps
  const keep = Math.max(1, rate / (11025 - crunch * 6500)), steps = 2 ** (7.5 - crunch * 4), soft = 1 - Math.exp(-tau * (4600 - crunch * 2200) / rate);
  let a = 0, b = 0, next = 0, held = 0, peak = 0, top = 0;
  for (let i = 0; i < n; i++) top = Math.max(top, Math.abs(y[i]));
  for (let i = 0; i < n; i++) {
    a += soft * (Math.tanh(3.2 * y[i] / (top || 1)) - a); b += soft * (a - b);
    if (i >= next) { next += keep; const c = Math.sign(b) * Math.log1p(40 * Math.abs(b)) / Math.log(41), q = Math.round(c * steps) / steps; held = Math.sign(q) * (41 ** Math.abs(q) - 1) / 40; }
    y[i] = held; peak = Math.max(peak, Math.abs(held));
  }
  for (let i = 0; i < n; i++) y[i] *= 0.8 / (peak || 1);
  return y;
}

// Plays a line. level() says how loud he is right now, so his mouth can follow.
export async function play(ctx, text, change, wanted = () => true) {
  const { samples, rate } = await speak(text, change);
  if (!wanted()) return null;
  const buf = ctx.createBuffer(1, samples.length, rate); buf.copyToChannel(samples, 0);
  const src = ctx.createBufferSource(), vol = ctx.createGain(); src.buffer = buf; vol.gain.value = 0.55; src.connect(vol).connect(ctx.destination); src.start();
  const began = ctx.currentTime;
  return {
    seconds: buf.duration, stop() { try { src.stop(); } catch {} },
    level() { const i = Math.floor((ctx.currentTime - began) * rate); let s = 0; for (let k = i; k < i + 600; k += 6) s += Math.abs(samples[k] || 0); return s / 100; }
  };
}

// Returns { samples, rate } for one line of speech
export async function speak(text, change = {}) {
  const v = { ...VOICE, ...change }, e = await load(), parts = [];
  e.set_voice(v.body); e.set_pitch(v.pitch); e.set_range(v.range); e.set_rate(v.speed);
  e.synthesize(text, audio => { if (audio?.length) parts.push(new Int16Array(audio)); return false; });
  const n = parts.reduce((s, p) => s + p.length, 0), x = new Float32Array(n); let o = 0;
  for (const p of parts) for (const s of p) x[o++] = s / 32768;
  const rate = e.get_samplerate();
  return { samples: crush(x, rate, v), rate };
}
