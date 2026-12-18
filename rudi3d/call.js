// "Call" in Rudi's chat window. The 3D Rudi only downloads when somebody calls him.
import "./rudi-data.js";
import { Rudi } from "./rudi3d.js";

const el = (tag, props = {}, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids); return n; };
const pick = a => a[Math.floor(Math.random() * a.length)];
const HELLO = ["You have reached the higher plane. This call may be recorded by the weather.", "Hello. I was already on the line.", "Thank you for calling. I have fewer polygons in person."];
const TRICKS = ["peace", "dance", "flip", "walk", "wave"];
const styled = new Promise((ok, no) => document.head.append(el("link", { rel: "stylesheet", href: new URL("call.css", import.meta.url).href, onload: ok, onerror: no })));
let speech = null, turn = 0;                            // what he is saying out loud, and which line we are on
let ui, brain, audio, rudi, live = false, trick = 0, last = 0, timer, hide, think, grab = null;
const me = { x: 0, y: 0, vy: 0, goal: null };

function build() {
  const u = {};
  u.cv = el("canvas"); u.cv.setAttribute("aria-hidden", "true");
  u.hit = el("button", { type: "button", className: "rc-grab" }); u.hit.setAttribute("aria-label", "Blue Rudi. Click to make him talk, drag to move him.");
  u.bal = el("p", { className: "rc-balloon", hidden: true });
  u.heard = el("p", { className: "rc-heard" }); u.heard.setAttribute("role", "status"); u.heard.style.cssText = "position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)";
  u.ask = el("input", { type: "text", maxLength: 300, placeholder: "Say something", autocomplete: "off" }); u.ask.setAttribute("aria-label", "Say something to Blue Rudi");
  u.form = el("form", {}, u.ask, el("button", { type: "submit", textContent: "Send" }));
  u.voice = el("select", {}, ...[["babble", "N64 babble"], ["robot", "90s computer"], ["off", "No sound"]].map(([value, textContent]) => el("option", { value, textContent }))); u.voice.setAttribute("aria-label", "Rudi's voice");
  try { u.voice.value = localStorage.getItem("rudi-voice") || "babble"; } catch {} if (!u.voice.value) u.voice.value = "babble";
  u.trick = el("button", { type: "button", textContent: "Trick" });
  u.fate = el("button", { type: "button", textContent: "I Ching" }); u.fate.title = "Type a question first if you have one";
  u.end = el("button", { type: "button", className: "rc-end", textContent: "Hang up" });
  u.bar = el("section", { className: "rc-bar" }, u.form, el("div", {}, u.voice, u.trick, u.fate, u.end)); u.bar.setAttribute("aria-label", "Call with Blue Rudi");
  u.card = el("div", { className: "rc-card", hidden: true });
  u.all = el("div", { className: "rc", hidden: true }, u.cv, u.hit, u.bal, u.heard, u.card, u.bar);
  document.body.append(u.all);
  return u;
}

/* ---------- standing around ---------- */
const H = () => ui.cv.offsetHeight, edge = () => Math.min(ui.cv.offsetWidth * .36, innerWidth / 2);
function ground() {                                     // he can stand on the control bar
  const b = ui.bar.getBoundingClientRect();
  return me.x > b.left - 20 && me.x < b.right + 20 ? b.top + 4 : innerHeight - 10;
}
function place() {
  const w = ui.cv.offsetWidth, h = H(), top = me.y - h * .93;
  me.x = Math.max(edge(), Math.min(innerWidth - edge(), me.x));
  ui.cv.style.transform = `translate(${Math.round(me.x - w / 2)}px, ${Math.round(top)}px)`;
  ui.hit.style.width = w * .5 + "px"; ui.hit.style.height = h * .78 + "px";
  ui.hit.style.transform = `translate(${Math.round(me.x - w * .25)}px, ${Math.round(top + h * .15)}px)`;
  if (ui.bal.hidden) return;
  const bw = ui.bal.offsetWidth, left = Math.max(12, Math.min(innerWidth - bw - 12, me.x - bw / 2));
  ui.bal.style.transform = `translate(${left}px, ${Math.max(8, top - ui.bal.offsetHeight + h * .1)}px)`;
  ui.bal.style.setProperty("--tip", Math.max(14, Math.min(bw - 30, me.x - left - 7)) + "px");
}
const calm = matchMedia("(prefers-reduced-motion: reduce)");
function step(dt) {
  if (!grab?.moved) {
    const g = ground();
    if (me.y < g - 1) { me.vy += 2600 * dt; me.y = Math.min(g, me.y + me.vy * dt); } else { me.y = g; me.vy = 0; }
  }
  if (me.goal !== null) {
    const d = me.goal - me.x, s = 170 * dt;
    if (Math.abs(d) <= s) { me.x = me.goal; me.goal = null; rudi.turn = 0; rudi.stop(); } else me.x += Math.sign(d) * s;
  }
  rudi.step(calm.matches && !rudi.act && !rudi.held ? dt * .15 : dt); place();
}
function loop(now) {
  if (!live) return;
  requestAnimationFrame(loop);
  if (now - last < 30) return;                           // 30 frames a second, like the real thing
  step(Math.min(.1, (now - last) / 1000)); last = now;
}

const closeCard = () => { ui.card.hidden = true; ui.card.replaceChildren(); };

/* ---------- voices ---------- */
function blip(ch) {
  if (ui.voice.value !== "babble" || !audio) return;
  const t = audio.currentTime, o = audio.createOscillator(), f = audio.createBiquadFilter(), g = audio.createGain(), v = "aeiou".indexOf(ch.toLowerCase());
  const base = 150 + (ch.charCodeAt(0) * 37 % 60);
  o.type = "sawtooth"; o.frequency.setValueAtTime(base * 1.12, t); o.frequency.exponentialRampToValueAtTime(base * .85, t + .085);
  f.type = "bandpass"; f.Q.value = 4; f.frequency.value = v < 0 ? 700 : [880, 1500, 2000, 620, 420][v];
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.3, t + .012); g.gain.exponentialRampToValueAtTime(.001, t + .095);
  o.connect(f).connect(g).connect(audio.destination); o.start(t); o.stop(t + .1);
}
function hush() {
  clearInterval(timer); clearTimeout(hide); clearTimeout(think); turn++; speech?.stop(); speech = null;
  if (rudi) { rudi.talking = false; if (rudi.act && /talk|think/.test(rudi.act.name)) rudi.stop(); }
}
const retro = () => import("./voice/rudi-voice.js").then(async v => { await v.load(); return v; });
async function say(text) {
  hush(); ui.bal.hidden = false; ui.heard.textContent = text;
  // The one serious thing he can say: no voice, no typing, and it stays up
  if (text.startsWith("Dropping the bit")) { rudi.stop(); me.goal = null; rudi.turn = 0; ui.bal.textContent = text; return; }
  ui.bal.textContent = "...";
  if (ui.voice.value === "robot" && audio) {
    const mine = turn;
    try { const s = await (await retro()).play(audio, text, {}, () => live && mine === turn); if (mine !== turn || !live) return; speech = s; } catch (e) { console.warn(e); if (mine !== turn || !live) return; }
  }
  if (speech) return follow(text);
  rudi.talking = true; ui.bal.textContent = "";
  let i = 0;
  timer = setInterval(() => {
    const ch = text[i++], c = ch.toLowerCase(); ui.bal.textContent = text.slice(0, i);
    if (i % 3 === 1) { const on = /[a-z0-9]/.test(c); rudi.mouth = !on ? 0 : "aeo".includes(c) ? 2 : "uw".includes(c) ? 3 : 1; if (on) blip(ch); }
    if (!rudi.act && !rudi.held) rudi.play("talk");
    if (i >= text.length) finish(text);
  }, 34);
}
// With the computer voice, the words and his mouth keep time with the sound
function follow(text) {
  const s = speech, began = performance.now(); rudi.talking = true;
  timer = setInterval(() => {
    const at = (performance.now() - began) / 1000, v = s.level();
    ui.bal.textContent = text.slice(0, Math.ceil(text.length * Math.min(1, at / s.seconds * 1.06)));
    rudi.mouth = v < .05 ? 0 : v < .2 ? 1 : v < .24 ? 3 : 2;
    if (!rudi.act && !rudi.held) rudi.play("talk");
    if (at >= s.seconds) finish(text);
  }, 50);
}
function finish(text) { clearInterval(timer); rudi.talking = false; if (rudi.act?.name === "talk") rudi.stop(); hide = setTimeout(() => { ui.bal.hidden = true; }, 3500 + text.length * 35); }
async function ask(text) {
  text = text.trim(); if (!text) return;
  closeCard(); hush(); const mine = turn; ui.bal.hidden = true; me.goal = null; rudi.turn = 0; rudi.play("think");
  let f = null;
  try { f = await brain.fortune(text); } catch (e) { console.warn(e); f = { say: "The coins rolled under the fridge and did not come back." }; }
  if (!live || mine !== turn) return;
  if (f) return void (think = setTimeout(() => {
    if (f.card) { const x = el("button", { type: "button", className: "rc-x", textContent: "\u00d7" }); x.setAttribute("aria-label", "Close the reading"); x.onclick = closeCard; ui.card.replaceChildren(x, f.card); ui.card.hidden = false; ui.card.scrollTop = 0; }
    say(f.say);
  }, 700));
  const answer = brain.hear(text);
  hush(); ui.bal.hidden = true; me.goal = null; rudi.turn = 0;
  if (answer.startsWith("Dropping the bit")) return say(answer);
  rudi.play("think"); think = setTimeout(() => say(answer), 900);
}

function wire() {
  ui.form.addEventListener("submit", e => { e.preventDefault(); ask(ui.ask.value); ui.ask.value = ""; });
  ui.voice.addEventListener("change", () => { speech?.stop(); if (ui.voice.value === "robot") retro().catch(() => {}); try { localStorage.setItem("rudi-voice", ui.voice.value); } catch {} });
  ui.fate.addEventListener("click", () => { const q = ui.ask.value.trim().replace(/^\/?\s*i[\s-]?ching\b/i, ""); ui.ask.value = ""; ask("/iching " + q); });
  ui.end.addEventListener("click", hangUp);
  ui.all.addEventListener("keydown", e => { if (e.key === "Escape") hangUp(); });
  ui.trick.addEventListener("click", () => {
    const t = TRICKS[trick++ % TRICKS.length]; me.goal = null; rudi.turn = 0;
    if (t === "walk") { const m = edge() + 10; me.goal = me.x < innerWidth / 2 ? innerWidth - m : m; rudi.turn = me.goal > me.x ? 1.15 : -1.15; }
    rudi.play(t);
  });
  const h = ui.hit; let dragged = false;
  h.addEventListener("pointerdown", e => { if (e.button) return; h.setPointerCapture(e.pointerId); dragged = false; grab = { x: e.clientX - me.x, y: e.clientY - me.y, sx: e.clientX, sy: e.clientY, moved: false }; });
  h.addEventListener("pointermove", e => {
    if (!grab) return;
    if (!grab.moved && Math.hypot(e.clientX - grab.sx, e.clientY - grab.sy) > 6) { grab.moved = dragged = true; me.goal = null; rudi.turn = 0; rudi.held = true; h.classList.add("held"); }
    if (grab.moved) { me.x = e.clientX - grab.x; me.y = Math.min(innerHeight - 10, Math.max(H() * .7, e.clientY - grab.y)); }
  });
  const drop = () => { if (grab?.moved) { rudi.held = false; rudi.stop(); me.vy = 0; } grab = null; h.classList.remove("held"); };
  h.addEventListener("pointerup", drop); h.addEventListener("pointercancel", drop);
  h.addEventListener("click", () => { if (dragged) { dragged = false; return; } me.goal = null; rudi.turn = 0; say(brain.line()); });
  addEventListener("pointermove", e => {
    if (!live) return;
    rudi.aim.x = Math.max(-1, Math.min(1, (e.clientX - me.x) / 420)); rudi.aim.y = Math.max(-1, Math.min(1, (me.y - H() * .6 - e.clientY) / 380));
  });
}

export async function answer(b, ctx) {
  await styled;
  brain = b; audio = ctx;
  if (!ui) { const u = build(); try { rudi = new Rudi(u.cv); } catch (e) { u.all.remove(); throw e; } ui = u; wire(); }
  if (ui.voice.value === "robot") retro().catch(() => {});
  ui.all.hidden = false; live = true; rudi.stop(); rudi.turn = 0;
  const small = innerWidth < 700; me.x = small ? innerWidth / 2 : innerWidth - 540; me.y = calm.matches ? innerHeight : 0; me.vy = 0; me.goal = null;   // he drops in from above
  last = performance.now(); requestAnimationFrame(loop);
  setTimeout(() => { if (live) { rudi.play("wave"); say(pick(HELLO)); } }, 900);
  if (!matchMedia("(pointer: coarse)").matches) ui.ask.focus({ preventScroll: true });
}
export function hangUp() { if (!live) return; hush(); live = false; grab = null; rudi.held = false; ui.bal.hidden = true; closeCard(); ui.all.hidden = true; brain.ended(); }
