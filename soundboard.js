// Soundboard for the homepage. Every sound here is generated in the browser.
//
// To use one of your own clips instead, drop the file in /assets/sounds/
// and add it to this list, e.g.  horn: "assets/sounds/horn.mp3"
const CLIPS = {};

let ctx;
function audio() {
  ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
  if (ctx.state === "suspended") ctx.resume();
  return ctx;
}

// One tone: frequency, start offset, length, wave shape, volume, optional end frequency
function tone(freq, at, len, type, vol, endFreq) {
  const a = audio(), t = a.currentTime + at;
  const osc = a.createOscillator(), gain = a.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (endFreq) osc.frequency.exponentialRampToValueAtTime(endFreq, t + len);
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.linearRampToValueAtTime(vol, t + 0.01);
  gain.gain.setValueAtTime(vol, t + Math.max(0.011, len - 0.04));
  gain.gain.linearRampToValueAtTime(0.0001, t + len);
  osc.connect(gain).connect(a.destination);
  osc.start(t);
  osc.stop(t + len + 0.02);
}

function clapping() {
  const a = audio(), len = 2.2, rate = a.sampleRate;
  const buf = a.createBuffer(1, rate * len, rate), d = buf.getChannelData(0);
  for (let c = 0; c < 170; c++) {
    const start = Math.floor(Math.random() * rate * (len - 0.1));
    const loud = 0.5 * (1 - start / d.length) + 0.1;
    for (let i = 0; i < rate * 0.03; i++) d[start + i] += (Math.random() * 2 - 1) * loud * Math.exp(-i / (rate * 0.006));
  }
  const src = a.createBufferSource(), band = a.createBiquadFilter(), gain = a.createGain();
  src.buffer = buf;
  band.type = "bandpass"; band.frequency.value = 1500; band.Q.value = 0.6;
  gain.gain.value = 0.5;
  src.connect(band).connect(gain).connect(a.destination);
  src.start();
}

const chirp = () => tone(3150, 0, 0.09, "square", 0.07);

const SOUNDS = {
  bleep: () => tone(1000, 0, 0.75, "sine", 0.2),
  horn: () => [0, 0.2, 0.4].forEach((t, i) =>
    [466, 470, 587].forEach(f => tone(f, t, i === 2 ? 0.75 : 0.14, "sawtooth", 0.07))),
  trombone: () => [[311, 0, 0.32], [294, 0.36, 0.32], [277, 0.72, 0.32], [262, 1.08, 1.0, 220]]
    .forEach(([f, t, l, e]) => tone(f, t, l, "sawtooth", 0.1, e)),
  clap: clapping,
};

const status = document.getElementById("deck-status");
const say = text => { if (status) status.textContent = text; };

function play(name) {
  if (CLIPS[name]) new Audio(CLIPS[name]).play();
  else SOUNDS[name]();
}

document.querySelectorAll("[data-sound]").forEach(pad =>
  pad.addEventListener("click", () => { play(pad.dataset.sound); say(""); }));

// The title bars bleep. They never reveal anything.
document.querySelectorAll(".censor").forEach(bar =>
  bar.addEventListener("click", () => {
    play("bleep");
    bar.classList.remove("hit");
    void bar.offsetWidth;
    bar.classList.add("hit");
  }));

// The smoke alarm: once it starts, it chirps until somebody changes the battery.
const alarm = document.getElementById("alarm");
let battery = null;
if (alarm) alarm.addEventListener("click", () => {
  const label = alarm.querySelector("span");
  if (battery) {
    clearInterval(battery);
    battery = null;
    alarm.classList.remove("beeping");
    label.textContent = "Smoke alarm";
    say("Battery replaced. Was that so hard?");
    tone(880, 0, 0.1, "sine", 0.12);
    tone(1320, 0.12, 0.16, "sine", 0.12);
  } else {
    chirp();
    battery = setInterval(chirp, 20000);
    alarm.classList.add("beeping");
    label.textContent = "Replace battery";
    say("Low battery. It will do this every 20 seconds now.");
  }
});
