// Scope Creep. Fill a row and the board gets a new column, so the row isn't full any more.
// There is no way to win. Lines delivered is always 0.
(() => {
  const $ = id => document.getElementById(id), cv = $("game"), g = cv.getContext("2d"), nx = $("next").getContext("2d");
  const ROWS = 16, START = 6;
  const PIECES = [
    { name: "Quick sync", color: "#ffd84d", cells: [[0, 0], [1, 0]] },
    { name: "Follow-up", color: "#ff8fcb", cells: [[0, 0], [1, 0], [2, 0]] },
    { name: "Action item", color: "#7fe3d4", cells: [[0, 0], [0, 1], [1, 1]] },
    { name: "Deck", color: "#9cc3ff", cells: [[0, 0], [1, 0], [0, 1], [1, 1]] },
    { name: "Pivot", color: "#ffb168", cells: [[0, 0], [0, 1], [1, 1], [2, 1], [2, 0]] },
    { name: "Dotted-line report", color: "#c9a6ff", cells: [[0, 0], [0, 1], [0, 2], [1, 2]] },
    { name: "Stakeholder", color: "#b6e36b", cells: [[1, 0], [0, 1], [1, 1], [2, 1], [1, 2]], rare: true }
  ];
  const ADDED = ["Amazing work. The client loved it so much they added a column.", "So close! We've widened the goals to reflect your success.", "Great line. Legal needs one more column.", "That was the old definition of done.", "Leadership saw the line and had a thought. The thought is a column.", "We re-baselined. You're now slightly behind.", "The column was always there. Check the minutes.", "I told them you could handle it. They believed me.", "Congratulations on phase one of the first phase.", "This column is strategic. Please don't ask about it.", "Finance found some extra width in the budget.", "Your reward for good work is the board.", "We're calling it a stretch goal. Look at it. It's stretched.", "The zeitgeist requested a column. I'm just the messenger."];
  const IDLE = ["Are we on track? Say yes.", "Just circling back on this.", "No pressure. It's due in the past.", "I put a meeting on top of your meeting.", "You're doing great. Do it faster.", "Can you drop it by end of day?", "I see a gap. I'm not saying whose."];
  const HELP = ["Help has arrived. It's a column.", "We've given you more space to succeed.", "Escalated. Management is thrilled you asked.", "I've added resources. The resource is a column."];
  const pick = a => a[Math.floor(Math.random() * a.length)];

  let cols, grid, cur, next, state = "idle", fall = 0, widen = null, added, asked, shake = 0, sound = null, muted = false, best = START;
  try { best = Number(localStorage.getItem("sc-best")) || START; muted = localStorage.getItem("sc-mute") === "1"; } catch {}
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- sound ---------- */
  function tone(f, at, len, type = "square", vol = 0.05, to) {
    if (muted || !sound) return;
    const t = sound.currentTime + at, o = sound.createOscillator(), v = sound.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.linearRampToValueAtTime(to, t + len);
    v.gain.setValueAtTime(vol, t); v.gain.exponentialRampToValueAtTime(0.0008, t + len);
    o.connect(v).connect(sound.destination); o.start(t); o.stop(t + len);
  }
  const fanfare = () => [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.09, 0.16));
  const letdown = () => { tone(311, 0, 0.28, "sawtooth", 0.05, 294); tone(277, 0.28, 0.28, "sawtooth", 0.05, 262); tone(233, 0.56, 0.6, "sawtooth", 0.06, 175); };

  /* ---------- the board ---------- */
  const make = () => { let p; do p = pick(PIECES); while (p.rare && Math.random() < 0.6); return p; };
  const cellsOf = (c, x = c.x, y = c.y, s = c.shape) => s.map(([a, b]) => [a + x, b + y]);
  const fits = (c, x, y, s) => cellsOf(c, x, y, s).every(([a, b]) => a >= 0 && a < cols && b < ROWS && (b < 0 || !grid[b][a]));
  const turned = s => { const r = s.map(([a, b]) => [-b, a]), mx = Math.min(...r.map(p => p[0])), my = Math.min(...r.map(p => p[1])); return r.map(([a, b]) => [a - mx, b - my]); };
  function spawn() {
    const p = next || make(); next = make();
    cur = { ...p, shape: p.cells, x: Math.floor((cols - 1 - Math.max(...p.cells.map(c => c[0]))) / 2), y: 0 };
    drawNext(); fall = 0;
    if (!fits(cur, cur.x, cur.y, cur.shape)) over();
  }
  function move(dx, dy) { if (state !== "play" || !cur) return false; if (!fits(cur, cur.x + dx, cur.y + dy, cur.shape)) return false; cur.x += dx; cur.y += dy; return true; }
  function turn() {
    if (state !== "play") return;
    const s = turned(cur.shape);
    for (const k of [0, -1, 1, -2, 2]) if (fits(cur, cur.x + k, cur.y, s)) { cur.shape = s; cur.x += k; tone(420, 0, 0.04, "square", 0.02); return; }
  }
  function down() { if (state !== "play") return; if (!move(0, 1)) lock(); else fall = 0; }
  function drop() { if (state !== "play") return; while (move(0, 1)); shake = calm ? 0 : 5; lock(); }
  function lock() {
    for (const [x, y] of cellsOf(cur)) if (y >= 0) grid[y][x] = cur.color;
    tone(130, 0, 0.08, "triangle", 0.12); cur = null;
    const full = grid.flatMap((r, y) => r.every(Boolean) ? [y] : []);
    if (full.length) creep(full, pick(ADDED)); else { if (Math.random() < 0.07) say(pick(IDLE)); spawn(); }
  }
  // The whole joke: celebrate first, then widen
  function creep(full, line) {
    const where = added === 0 ? cols : added === 1 ? 0 : added < 5 ? (Math.random() < 0.5 ? 0 : cols) : Math.floor(Math.random() * (cols + 1));
    widen = { t: 0, full, at: where, line, done: false }; state = "widen";
    if (full.length) { fanfare(); say(full.length > 1 ? "You did it! Several lines!" : "You did it! A finished line!"); }
  }
  function finishWiden() {
    const { at } = widen;
    if (cur && at <= cur.x) cur.x++;
    widen = null; state = "play";
    if (!cur) spawn();
  }
  function start() {
    cols = START; grid = Array.from({ length: ROWS }, () => Array(cols).fill(null)); added = 0; asked = 0; next = null; cur = null; widen = null; state = "play";
    $("cover").hidden = true; $("pause").textContent = "Pause"; stats(); say("Six columns. One line. You'll be home by lunch."); spawn(); cv.focus({ preventScroll: true });
  }
  function over() {
    state = "over"; cur = null; letdown();
    $("title").textContent = "Project cancelled";
    $("blurb").textContent = `You finished ${added - asked} ${added - asked === 1 ? "line" : "lines"} and delivered 0. The board is ${cols} columns wide. ` + (cols >= 14 ? "Frankly, we're frightened." : cols >= 10 ? "You've been promoted to a wider board." : "Nobody has ever won. You were not close.");
    $("start").textContent = "Start over, with learnings"; $("keys").hidden = true; $("cover").hidden = false;
    say("This is a success if you don't look at it."); $("start").focus({ preventScroll: true });
  }
  const say = t => { $("boss").textContent = t; };
  function stats() { $("cols").textContent = cols; if (cols > best) { best = cols; try { localStorage.setItem("sc-best", best); } catch {} } $("best").textContent = best; }
  function pause(force) {
    if (state === "play" && force !== false) { state = "pause"; $("title").textContent = "On hold"; $("blurb").textContent = "The deadline is not on hold."; $("start").textContent = "Back to work"; $("keys").hidden = false; $("cover").hidden = false; $("pause").textContent = "Resume"; }
    else if (state === "pause") { state = "play"; $("cover").hidden = true; $("pause").textContent = "Pause"; cv.focus({ preventScroll: true }); }
  }

  /* ---------- drawing ---------- */
  let W = 0, H = 0;
  function size() { const r = cv.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1); W = r.width; H = r.height; cv.width = W * d; cv.height = H * d; g.setTransform(d, 0, 0, d, 0, 0); }
  new ResizeObserver(size).observe(cv);
  function note(c, x, y, s, color, ghost) {
    const m = Math.max(0.5, s * 0.04); x += m; y += m; s -= m * 2;
    if (ghost) { c.strokeStyle = "#8a7fa8"; c.lineWidth = Math.max(1, s * 0.05); c.setLineDash([s * 0.18, s * 0.12]); c.strokeRect(x + 1, y + 1, s - 2, s - 2); c.setLineDash([]); return; }
    const f = s * 0.26;
    c.fillStyle = "#00000024"; c.fillRect(x + s * 0.05, y + s * 0.07, s, s);
    c.fillStyle = color; c.beginPath(); c.moveTo(x, y); c.lineTo(x + s, y); c.lineTo(x + s, y + s - f); c.lineTo(x + s - f, y + s); c.lineTo(x, y + s); c.fill();
    c.fillStyle = "#0000002e"; c.beginPath(); c.moveTo(x + s, y + s - f); c.lineTo(x + s - f, y + s); c.lineTo(x + s - f, y + s - f); c.fill();
    c.fillStyle = "#2a1a4a59"; c.fillRect(x + s * 0.16, y + s * 0.24, s * 0.62, Math.max(1, s * 0.07)); c.fillRect(x + s * 0.16, y + s * 0.46, s * 0.42, Math.max(1, s * 0.07));
  }
  function draw(now) {
    if (!W) return;
    g.clearRect(0, 0, W, H); if (!grid) { grid = Array.from({ length: ROWS }, () => Array(START).fill(null)); cols = START; }
    // During a widening the new column grows from nothing to full width
    const grow = widen ? Math.max(0, Math.min(1, (widen.t - (widen.full.length ? 1.05 : 0.1)) / 0.55)) : 0, ease = grow * grow * (3 - 2 * grow);
    const shown = cols - (widen?.done ? 1 - ease : 0), s = Math.min((W - 16) / shown, (H - 8) / ROWS), bw = shown * s, x0 = (W - bw) / 2 + (shake ? Math.sin(now / 18) * shake : 0), y0 = H - ROWS * s - 4;
    const X = c => x0 + (widen?.done && c > widen.at ? (c - 1 + ease) * s : c * s);
    g.fillStyle = "#ffffff"; g.fillRect(x0, y0, bw, ROWS * s);
    g.strokeStyle = "#d9dfee"; g.lineWidth = 1; g.beginPath();
    for (let c = 0; c <= cols; c++) { const x = c === cols ? x0 + bw : X(c); g.moveTo(x, y0); g.lineTo(x, y0 + ROWS * s); }
    for (let r = 0; r <= ROWS; r++) { g.moveTo(x0, y0 + r * s); g.lineTo(x0 + bw, y0 + r * s); } g.stroke();
    if (widen?.done) { g.fillStyle = "#ff4fc055"; g.fillRect(X(widen.at), y0, s * ease, ROWS * s); }
    g.strokeStyle = "#3a2a66"; g.lineWidth = 3; g.strokeRect(x0, y0, bw, ROWS * s);
    for (let r = 0; r < ROWS; r++) for (let c = 0; c < cols; c++) if (grid[r][c]) note(g, X(c), y0 + r * s, s, widen?.full.includes(r) && !widen.done && Math.floor(widen.t * 10) % 2 ? "#ffffff" : grid[r][c]);
    if (cur) {
      let gy = cur.y; while (fits(cur, cur.x, gy + 1, cur.shape)) gy++;
      if (state !== "widen") for (const [a, b] of cellsOf(cur, cur.x, gy)) if (b >= 0) note(g, X(a), y0 + b * s, s, "", true);
      const shift = widen?.done && widen.at <= cur.x ? 1 : 0;
      for (const [a, b] of cellsOf(cur)) if (b >= 0) note(g, X(a + shift), y0 + b * s, s, cur.color);
    }
    if (widen && widen.full.length && !widen.done) {                  // the cruel part
      const k = Math.min(1, widen.t / 0.18); g.save(); g.translate(W / 2, H * 0.4); g.rotate(-0.06); g.scale(k, k);
      const z = Math.min(W / 9.5, 52); g.font = `850 ${z}px Archivo, sans-serif`; g.textAlign = "center"; g.textBaseline = "middle"; const w = g.measureText("Line complete!").width + z;
      g.fillStyle = "#12964a"; g.fillRect(-w / 2, -z * 0.85, w, z * 1.7); g.fillStyle = "#fff"; g.fillText("Line complete!", 0, 2); g.restore();
      if (!calm) for (let i = 0; i < 40; i++) { const a = i * 2.4, d = widen.t * (120 + i * 7); g.fillStyle = PIECES[i % 6].color; g.fillRect(W / 2 + Math.cos(a) * d, H * 0.4 + Math.sin(a) * d * 0.7 + widen.t * widen.t * 130, 7, 7); }
    }
  }
  function drawNext() {
    const s = 24, w = Math.max(...next.cells.map(c => c[0])) + 1, h = Math.max(...next.cells.map(c => c[1])) + 1;
    nx.clearRect(0, 0, 132, 92); for (const [a, b] of next.cells) note(nx, (132 - w * s) / 2 + a * s, (92 - h * s) / 2 + b * s, s, next.color);
    $("nextname").textContent = next.name;
  }

  /* ---------- the clock ---------- */
  let last = 0;
  function tick(dt, now) {
    shake = shake > 0.4 ? shake * 0.85 : 0;
    if (state === "play") { fall += dt; if (fall > Math.max(0.16, 0.8 - added * 0.045)) { fall = 0; if (!move(0, 1)) lock(); } }
    if (widen) {
      widen.t += dt;
      if (!widen.done && widen.t > (widen.full.length ? 1.05 : 0.1)) {
        widen.done = true; grid.forEach(r => r.splice(widen.at, 0, null)); cols++; added++; letdown(); say(widen.line); stats();
      }
      if (widen.t > (widen.full.length ? 1.75 : 0.8)) finishWiden();
    }
    draw(now);
  }
  const loop = now => { tick(Math.min(0.05, (now - last) / 1000), now); last = now; requestAnimationFrame(loop); };
  requestAnimationFrame(loop);

  /* ---------- controls ---------- */
  const wake = () => { try { sound ??= new (window.AudioContext || window.webkitAudioContext)(); sound.resume(); } catch {} };
  const act = { left: () => move(-1, 0), right: () => move(1, 0), down, turn, drop };
  const KEYS = { ArrowLeft: "left", a: "left", ArrowRight: "right", d: "right", ArrowDown: "down", s: "down", ArrowUp: "turn", w: "turn", " ": "drop" };
  addEventListener("keydown", e => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key.toLowerCase() === "p" || e.key === "Escape") { if (state === "play" || state === "pause") { e.preventDefault(); pause(); } return; }
    const k = KEYS[e.key] || KEYS[e.key.toLowerCase()]; if (!k || state === "idle" || state === "over" || state === "pause") return;
    if (e.target.tagName === "BUTTON" && e.key === " ") e.target.blur();
    e.preventDefault(); if (e.repeat && (k === "turn" || k === "drop")) return; act[k]();
  });
  addEventListener("keyup", e => { if (e.key === " " && state !== "idle" && state !== "over" && state !== "pause") e.preventDefault(); });
  $("start").addEventListener("click", () => { wake(); state === "pause" ? pause() : start(); });
  $("pause").addEventListener("click", () => pause());
  $("mute").addEventListener("click", () => { muted = !muted; mute(); try { localStorage.setItem("sc-mute", muted ? "1" : "0"); } catch {} });
  const mute = () => { $("mute").textContent = muted ? "Unmute" : "Mute"; $("mute").setAttribute("aria-pressed", String(muted)); }; mute();
  $("escalate").addEventListener("click", () => { if (state === "play") { asked++; creep([], pick(HELP)); cv.focus({ preventScroll: true }); } else if (state !== "widen") say("Start the project first. Then we can ruin it."); });
  for (const b of document.querySelectorAll(".touch button")) {
    let t; const off = () => clearInterval(t);
    b.addEventListener("pointerdown", e => { e.preventDefault(); wake(); const k = b.dataset.k; act[k](); off(); if (k !== "turn" && k !== "drop") { const t0 = Date.now(); t = setInterval(() => { if (Date.now() - t0 > 220) act[k](); }, 70); } });
    for (const n of ["pointerup", "pointercancel", "pointerleave"]) b.addEventListener(n, off);
  }
  let sw = null;                                                      // tap to turn, drag to move, flick down to drop
  cv.addEventListener("pointerdown", e => { sw = { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, t: Date.now() }; cv.setPointerCapture(e.pointerId); });
  cv.addEventListener("pointermove", e => { if (!sw) return; const step = Math.max(18, W / cols * 0.8); while (Math.abs(e.clientX - sw.x) > step) { const d = Math.sign(e.clientX - sw.x); move(d, 0); sw.x += d * step; } });
  cv.addEventListener("pointerup", e => { if (!sw) return; const dx = e.clientX - sw.x0, dy = e.clientY - sw.y0; if (Math.hypot(dx, dy) < 10) turn(); else if (dy > 60 && dy > Math.abs(dx) * 1.5 && Date.now() - sw.t < 450) drop(); sw = null; });
  document.addEventListener("visibilitychange", () => { if (document.hidden && state === "play") pause(); });
  $("best").textContent = best;
  window.scopeCreep = { get state() { return state; }, get cols() { return cols; }, get added() { return added; }, get grid() { return grid; }, get cur() { return cur; }, act, tick, fits: (x, s) => { let y = cur.y; while (fits(cur, x, y + 1, s)) y++; return fits(cur, x, cur.y, s) ? y : -1; }, turned };
})();
