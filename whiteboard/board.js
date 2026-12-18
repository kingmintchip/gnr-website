// The G&R Show whiteboard, page side.
//   ?stream=1   for OBS: no buttons, new things appear after a delay, and the view follows them
//   ?wall=3     look back at an old wall
(() => {
  const API = (window.WALL_API || "").replace(/\/$/, "");
  const PARAMS = new URLSearchParams(location.search);
  const STREAM = PARAMS.has("stream"), STREAM_DELAY = 10_000;
  const W = 40000, H = 22500;
  const COLORS = { "#ffffff": "White", "#ff4fc0": "Pink", "#2ce8d6": "Cyan", "#ffe14a": "Yellow", "#ff6b4a": "Orange", "#7dff7a": "Green", "#1769c4": "Blue", "#000000": "Black" };
  const INK = [6, 14, 36], TEXT = [48, 90, 180];
  const MAX_FILE = 1_800_000;

  const $ = id => document.getElementById(id);
  const view = $("view"), board = $("board"), pop = $("pop"), modBox = $("mod");
  const el = (tag, props = {}, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids); return n; };
  const btn = (text, fn, cls = "") => el("button", { type: "button", textContent: text, className: cls, onclick: fn });
  const store = { get: k => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { v === null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch {} } };

  const items = new Map(), nodes = new Map();
  let me = null, frozen = false, past = false, info = { bans: [], walls: [] }, wallNo = 1;
  let mode = "hand", color = "#ffffff", size = 1, sel = null;
  document.body.classList.toggle("stream", STREAM);

  // Coming back from Discord: pick up the login, then take it out of the address bar
  const back = new URLSearchParams(location.hash.slice(1));
  if (back.get("token")) store.set("wall-token", back.get("token"));
  const ERR = { login: "That sign-in didn't work. Try again.", new: "Your Discord account is too new to post here.", member: "Join our Discord server first, then sign in again." }[back.get("error")];
  if (back.has("token") || back.has("error")) history.replaceState(null, "", location.pathname + location.search);

  let toastTimer;
  function toast(text) { $("toast").textContent = text; clearTimeout(toastTimer); toastTimer = setTimeout(() => $("toast").textContent = "", 5000); }

  /* ---------- camera ---------- */
  const cam = { x: 0, y: 0, z: 0.2 };
  let moved = false;
  function paint() {
    board.style.transform = `translate(${cam.x}px,${cam.y}px) scale(${cam.z})`;
    board.classList.toggle("far", cam.z < 0.12);
    placePop();
    queueCull();
  }
  const viewBox = c => ({ x: -c.x / c.z, y: -c.y / c.z, w: innerWidth / c.z, h: innerHeight / c.z });
  const fitZoom = () => Math.min(innerWidth / W, innerHeight / H);
  function aim(b, lo, hi) {                                  // point the camera at a box
    const z = Math.min(hi, Math.max(lo, Math.min(innerWidth / b.w, (innerHeight - (STREAM ? 0 : 150)) / b.h) * 0.86));
    cam.z = z; cam.x = innerWidth / 2 - (b.x + b.w / 2) * z; cam.y = innerHeight / 2 - (b.y + b.h / 2) * z;
    keepIn(); paint();
  }
  function contents() {
    let x = Infinity, y = Infinity, X = -Infinity, Y = -Infinity;
    for (const it of items.values()) { const b = boxOf(it); x = Math.min(x, b.x); y = Math.min(y, b.y); X = Math.max(X, b.x + b.w); Y = Math.max(Y, b.y + b.h); }
    return x === Infinity ? null : { x, y, w: X - x, h: Y - y };
  }
  const middle = { x: W / 2 - 3200, y: H / 2 - 1800, w: 6400, h: 3600 };
  const fit = () => aim(contents() || middle, fitZoom(), 0.6);
  const newest = () => [...items.values()].reduce((a, b) => (!a || b.ts > a.ts || (b.ts === a.ts && b.seq > a.seq) ? b : a), null);
  const around = it => { const b = boxOf(it), w = Math.max(3200, b.w * 1.6), h = Math.max(1800, b.h * 1.6); return { x: b.x + b.w / 2 - w / 2, y: b.y + b.h / 2 - h / 2, w, h }; };
  function zoomAt(px, py, f) {
    const z = Math.min(3, Math.max(fitZoom() * 0.8, cam.z * f));
    cam.x = px - (px - cam.x) * z / cam.z; cam.y = py - (py - cam.y) * z / cam.z; cam.z = z;
    moved = true; keepIn(); paint();
  }
  function keepIn() {
    const m = 120;
    cam.x = Math.min(innerWidth - m, Math.max(m - W * cam.z, cam.x));
    cam.y = Math.min(innerHeight - m, Math.max(m - H * cam.z, cam.y));
  }

  /* Only what's on screen gets drawn, so a huge wall stays quick */
  let culling = 0, alsoShow = null;
  function queueCull() { if (!culling) culling = requestAnimationFrame(cull); }
  function cull() {
    culling = 0;
    const boxes = [viewBox(cam)]; if (alsoShow) boxes.push(alsoShow);
    const near = boxes.map(v => ({ x: v.x - v.w * 0.25, y: v.y - v.h * 0.25, X: v.x + v.w * 1.25, Y: v.y + v.h * 1.25 }));
    for (const [id, n] of nodes) {
      const b = boxOf(items.get(id));
      const on = near.some(v => b.x < v.X && b.x + b.w > v.x && b.y < v.Y && b.y + b.h > v.y);
      if (on === (n.style.display === "none")) n.style.display = on ? "" : "none";
    }
  }
  const toBoard = (px, py) => ({ x: (px - cam.x) / cam.z, y: (py - cam.y) / cam.z });
  const inside = p => p.x >= 0 && p.y >= 0 && p.x <= W && p.y <= H;
  addEventListener("resize", () => { if (STREAM) fit(); else { keepIn(); paint(); } });

  /* ---------- drawing things ---------- */
  const boxes = new WeakMap();                               // each thing's size, worked out once
  function boxOf(it) {
    let s = boxes.get(it.data);
    if (it.kind === "image") s = { x: 0, y: 0, w: it.w, h: it.h };
    else if (!s) {
      if (it.kind === "ink") {
        let x = 0, y = 0, X = 0, Y = 0; const p = it.data.p, t = it.data.s;
        for (let i = 0; i < p.length; i += 2) { x = Math.min(x, p[i]); X = Math.max(X, p[i]); y = Math.min(y, p[i + 1]); Y = Math.max(Y, p[i + 1]); }
        s = { x: x - t, y: y - t, w: X - x + 2 * t, h: Y - y + 2 * t };
      } else {
        const lines = it.data.text.split("\n"), z = it.data.s, wide = l => l.length * z * 0.62;
        s = { x: 0, y: 0, w: Math.min(2400, Math.max(...lines.map(wide))), h: lines.reduce((h, l) => h + Math.ceil(Math.max(1, wide(l) / 2200)) * z * 1.1, 0) };
      }
      boxes.set(it.data, s);
    }
    return { x: it.x + s.x, y: it.y + s.y, w: s.w, h: s.h };
  }
  const SVG = "http://www.w3.org/2000/svg";
  function pathOf(p) {
    if (p.length < 6) return `M${p[0]} ${p[1]}L${p[p.length - 2] + 0.1} ${p[p.length - 1]}`;
    let d = `M${p[0]} ${p[1]}`;
    for (let i = 2; i < p.length - 2; i += 2) d += `Q${p[i]} ${p[i + 1]} ${(p[i] + p[i + 2]) / 2} ${(p[i + 1] + p[i + 3]) / 2}`;
    return d + `L${p[p.length - 2]} ${p[p.length - 1]}`;
  }
  function inkNode(it) {
    const s = document.createElementNS(SVG, "svg"), path = document.createElementNS(SVG, "path");
    s.setAttribute("width", 1); s.setAttribute("height", 1);
    path.setAttribute("d", pathOf(it.data.p)); path.setAttribute("stroke", it.data.c); path.setAttribute("stroke-width", it.data.s);
    s.append(path);
    return s;
  }
  function draw(it) {
    items.set(it.id, it);
    let n = nodes.get(it.id);
    if (!n) {
      if (it.kind === "ink") n = inkNode(it);
      else if (it.kind === "text") n = el("div", { textContent: it.data.text });
      else n = el("div", {}, el("img", { src: it.src || `${API}/image/${it.id}`, alt: `Image posted by ${it.by}`, draggable: false, decoding: "async" }));
      n.dataset.id = it.id;
      nodes.set(it.id, n);
      n.style.display = "none";                              // cull() shows it if it's in view
      board.append(n);
    }
    n.setAttribute("class", "it" + (it.kind === "text" ? " note" : "") + (sel === it.id ? " sel" : ""));
    n.style.left = it.x + "px"; n.style.top = it.y + "px"; n.style.zIndex = it.seq;
    if (it.kind === "image") { n.style.width = it.w + "px"; n.style.height = it.h + "px"; }
    if (it.kind === "text") { n.style.color = it.data.c; n.style.fontSize = it.data.s + "px"; }
    if (sel === it.id) showGrip();
    queueCull();
  }
  function drop(id) {
    if (sel === id) select(null);
    items.delete(id);
    nodes.get(id)?.remove();
    nodes.delete(id);
  }
  function clearAll() { [...items.keys()].forEach(drop); }

  /* ---------- picking something ---------- */
  let grip = null;
  function showGrip() {
    grip?.remove(); grip = null;
    const it = items.get(sel);
    if (!it || it.kind !== "image" || !canEdit(it)) return;
    grip = el("div", { className: "grip" });
    grip.style.left = it.x + it.w + "px"; grip.style.top = it.y + it.h + "px"; grip.style.zIndex = 9e6;
    board.append(grip);
  }
  const canEdit = it => !past && me && (it.mine || me.mod);
  function select(id) {
    const old = sel; sel = id;
    if (old && items.has(old)) nodes.get(old).classList.remove("sel");
    grip?.remove(); grip = null;
    pop.hidden = true; pop.replaceChildren();
    const it = items.get(id);
    if (!it) return;
    nodes.get(id).classList.add("sel");
    showGrip();
    pop.append(el("span", { textContent: (it.mine ? "Yours" : "By " + it.by) }));
    if (canEdit(it)) pop.append(btn("Delete", () => { net.send({ t: "del", id }); select(null); }, "no"));
    if (!past && me?.mod && it.uid && !it.mine) {
      pop.append(btn("Clear everything of theirs", () => confirm(`Remove everything ${it.by} put on this wall?`) && net.send({ t: "clearUser", uid: it.uid })));
      pop.append(btn("Ban", () => confirm(`Ban ${it.by} and remove everything they put on this wall?`) && net.send({ t: "ban", uid: it.uid }), "no"));
    }
    pop.hidden = false;
    placePop();
  }
  function placePop() {
    const n = sel && nodes.get(sel);
    if (!n || pop.hidden) return;
    const r = (n.querySelector("path") || n).getBoundingClientRect();
    pop.style.left = Math.max(12, Math.min(innerWidth - pop.offsetWidth - 12, r.left)) + "px";
    pop.style.top = Math.max(70, Math.min(innerHeight - pop.offsetHeight - 130, r.bottom + 14)) + "px";
  }

  /* ---------- tools ---------- */
  const press = (box, on) => box.querySelectorAll("button[aria-pressed]").forEach(b => b.setAttribute("aria-pressed", String(b === on)));
  function setMode(m) {
    if (m !== "hand" && !canPost()) return;
    mode = m;
    finishText();
    select(null);
    view.className = m;
    press($("modes"), $("modes").querySelector(`[data-mode=${m}]`));
  }
  function canPost() {
    if (past) return toast("This is an old wall. You can look but not touch."), false;
    if (!me) return toast("Sign in with Discord to post on the wall."), false;
    if (me.banned) return toast("You can't post on the wall."), false;
    if (frozen && !me.mod) return toast("The wall is frozen right now. Try again in a bit."), false;
    return true;
  }
  $("modes").addEventListener("click", e => { const b = e.target.closest("[data-mode]"); if (b) setMode(b.dataset.mode); });
  for (const [c, name] of Object.entries(COLORS)) {
    const b = btn("", () => { color = c; press($("colors"), b); const ed = $("editor"); if (ed) { ed.style.color = c; ed.focus(); } });
    b.style.background = c; b.setAttribute("aria-label", name); b.setAttribute("aria-pressed", String(c === color));
    $("colors").append(b);
  }
  $("sizes").addEventListener("click", e => {
    const b = e.target.closest("[data-size]"); if (!b) return;
    size = +b.dataset.size; press($("sizes"), b);
    const ed = $("editor"); if (ed) { ed.style.fontSize = TEXT[size] + "px"; ed.focus(); }
  });
  $("zin").onclick = () => zoomAt(innerWidth / 2, innerHeight / 2, 1.4);
  $("zout").onclick = () => zoomAt(innerWidth / 2, innerHeight / 2, 1 / 1.4);
  $("zfit").onclick = fit;
  $("znew").onclick = () => { const it = newest(); if (it) aim(around(it), 0.05, 1); };

  /* ---------- pointer ---------- */
  const fingers = new Map();
  let act = null, pinch = null;
  view.addEventListener("pointerdown", e => {
    if (STREAM || (e.button && e.button !== 1)) return;
    if (e.target.id === "editor") return;
    view.setPointerCapture(e.pointerId);
    fingers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (fingers.size === 2) {
      if (act?.type === "ink") act.node.remove();
      act = null;
      const [a, b] = [...fingers.values()];
      pinch = { d: Math.hypot(a.x - b.x, a.y - b.y), x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
      return;
    }
    if (fingers.size > 2) return;
    const p = toBoard(e.clientX, e.clientY);
    const hit = e.target.closest?.("[data-id]")?.dataset.id;
    if (e.target.className === "grip") act = { type: "size", id: sel, p, w: items.get(sel).w, h: items.get(sel).h };
    else if (mode === "ink" && e.button !== 1) {
      if (!inside(p) || !canPost()) return;
      const x = Math.round(p.x), y = Math.round(p.y);
      const it = { kind: "ink", x, y, data: { c: color, s: INK[size], p: [0, 0] } };
      const node = inkNode(it);
      node.setAttribute("class", "it"); node.style.left = x + "px"; node.style.top = y + "px"; node.style.zIndex = 8e6;
      board.append(node);
      act = { type: "ink", it, node };
    } else if (mode === "text" && e.button !== 1) {
      e.preventDefault();
      if ($("editor")) finishText(); else if (inside(p) && canPost()) startText(p);
    } else act = { type: "pan", sx: e.clientX, sy: e.clientY, cx: cam.x, cy: cam.y, hit, p, far: false };
  });
  view.addEventListener("pointermove", e => {
    if (!fingers.has(e.pointerId)) return;
    fingers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pinch && fingers.size === 2) {
      const [a, b] = [...fingers.values()], d = Math.hypot(a.x - b.x, a.y - b.y), x = (a.x + b.x) / 2, y = (a.y + b.y) / 2;
      cam.x += x - pinch.x; cam.y += y - pinch.y;
      zoomAt(x, y, d / (pinch.d || 1));
      pinch = { d, x, y };
      return;
    }
    if (!act) return;
    const p = toBoard(e.clientX, e.clientY);
    if (act.type === "ink") {
      const pts = act.it.data.p;
      for (const ev of e.getCoalescedEvents?.() ?? [e]) {
        const q = toBoard(ev.clientX, ev.clientY);
        const x = Math.round(Math.min(W, Math.max(0, q.x)) - act.it.x), y = Math.round(Math.min(H, Math.max(0, q.y)) - act.it.y);
        if (Math.hypot(x - pts[pts.length - 2], y - pts[pts.length - 1]) >= Math.max(4, 2 / cam.z)) pts.push(x, y);
        if (pts.length >= 1200) break;
      }
      act.node.firstChild.setAttribute("d", pathOf(pts));
      if (pts.length >= 1200) endInk();
    } else if (act.type === "size") {
      const it = items.get(act.id); if (!it) return;
      it.w = Math.round(Math.min(2400, Math.max(80, act.w + p.x - act.p.x))); it.h = Math.round(act.h * it.w / act.w);
      draw(it); placePop();
    } else {
      if (!act.far && Math.hypot(e.clientX - act.sx, e.clientY - act.sy) < 5) return;
      if (!act.far) {
        act.far = true;
        const it = items.get(act.hit);
        if (it && sel === act.hit && canEdit(it)) { act.type = "drag"; act.ox = it.x; act.oy = it.y; }
        else view.classList.add("dragging");
      }
      if (act.type === "drag") {
        const it = items.get(act.hit); if (!it) return;
        it.x = Math.round(Math.min(W - 20, Math.max(0, act.ox + p.x - act.p.x))); it.y = Math.round(Math.min(H - 20, Math.max(0, act.oy + p.y - act.p.y)));
        draw(it); placePop();
      } else { cam.x = act.cx + e.clientX - act.sx; cam.y = act.cy + e.clientY - act.sy; moved = true; keepIn(); paint(); }
    }
  });
  function endInk() {
    const { it, node } = act; act = null;
    net.add(it, () => node.remove());
  }
  function up(e) {
    fingers.delete(e.pointerId);
    if (fingers.size < 2) pinch = null;
    view.classList.remove("dragging");
    if (!act) return;
    if (act.type === "ink") endInk();
    else if (act.type === "size" || act.type === "drag") { const it = items.get(act.id || act.hit); if (it) net.send({ t: "move", id: it.id, x: it.x, y: it.y, w: it.kind === "image" ? it.w : undefined }); }
    else if (!act.far) select(act.hit || null);
    act = null;
  }
  view.addEventListener("pointerup", up);
  view.addEventListener("pointercancel", up);
  view.addEventListener("wheel", e => { e.preventDefault(); if (!STREAM) zoomAt(e.clientX, e.clientY, Math.exp(-e.deltaY * (e.ctrlKey ? 0.01 : 0.0015))); }, { passive: false });
  addEventListener("keydown", e => {
    if (STREAM || /INPUT|TEXTAREA/.test(e.target.tagName)) return;
    const it = items.get(sel);
    if ((e.key === "Delete" || e.key === "Backspace") && it && canEdit(it)) { net.send({ t: "del", id: sel }); select(null); }
    else if (e.key === "Escape") setMode("hand");
    else if (e.key.startsWith("Arrow") && document.activeElement === view) { cam.x += { ArrowLeft: 80, ArrowRight: -80 }[e.key] || 0; cam.y += { ArrowUp: 80, ArrowDown: -80 }[e.key] || 0; moved = true; keepIn(); paint(); }
  });

  /* ---------- text ---------- */
  function startText(p) {
    const t = el("textarea", { id: "editor", maxLength: 280, rows: 1, placeholder: "Say something" });
    Object.assign(t.style, { left: p.x + "px", top: p.y - TEXT[size] / 2 + "px", color, fontSize: TEXT[size] + "px", zIndex: 8e6, width: "1600px" });
    t.setAttribute("aria-label", "Text for the wall");
    const grow = () => { t.style.height = "auto"; t.style.height = t.scrollHeight + "px"; };
    t.addEventListener("input", grow);
    t.addEventListener("keydown", e => { if (e.key === "Escape") { t.value = ""; finishText(); } if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); finishText(); } });
    board.append(t); grow();
    setTimeout(() => t.focus({ preventScroll: true }));
  }
  function finishText() {
    const t = $("editor"); if (!t) return;
    const text = t.value.trim(), x = Math.round(parseFloat(t.style.left)), y = Math.max(0, Math.round(parseFloat(t.style.top)));
    const kind = { c: color, s: TEXT[size], text };
    t.remove();
    if (text) net.add({ kind: "text", x, y, data: kind });
  }

  /* ---------- images ---------- */
  $("pickimg").onclick = () => { if (canPost()) $("file").click(); };
  $("file").onchange = e => { if (e.target.files[0]) addFile(e.target.files[0]); e.target.value = ""; };
  addEventListener("paste", e => { const f = [...(e.clipboardData?.files || [])].find(f => f.type.startsWith("image/")); if (f && canPost()) { e.preventDefault(); addFile(f); } });
  addEventListener("dragover", e => e.preventDefault());
  addEventListener("drop", e => { e.preventDefault(); const f = e.dataTransfer?.files[0]; if (f && canPost()) addFile(f, toBoard(e.clientX, e.clientY)); });
  async function addFile(file, at) {
    if (!/^image\/(png|jpeg|gif|webp)$/.test(file.type)) return toast("Only PNG, JPG, GIF and WebP images work.");
    let bmp; try { bmp = await createImageBitmap(file); } catch { return toast("That image wouldn't open."); }
    let blob = file;
    const ratio = bmp.height / bmp.width;
    if (file.type !== "image/gif") {                     // shrinking also strips location data from phone photos
      const s = Math.min(1, 1400 / Math.max(bmp.width, bmp.height));
      const c = el("canvas", { width: Math.max(1, Math.round(bmp.width * s)), height: Math.max(1, Math.round(bmp.height * s)) });
      c.getContext("2d").drawImage(bmp, 0, 0, c.width, c.height);
      blob = await new Promise(r => c.toBlob(r, "image/webp", 0.85));
      if (blob.size > MAX_FILE) blob = await new Promise(r => c.toBlob(r, "image/jpeg", 0.7));
    }
    if (blob.size > MAX_FILE) return toast("That GIF is too big. The limit is 1.8 MB.");
    let w = Math.min(900, Math.max(200, bmp.width)), h = w * ratio;
    if (h > 900) { w *= 900 / h; h = 900; }
    w = Math.max(40, w); h = Math.max(20, w * ratio);
    const c = at || toBoard(innerWidth / 2, innerHeight / 2);
    const x = Math.round(Math.min(W - w, Math.max(0, c.x - w / 2))), y = Math.round(Math.min(H - h, Math.max(0, c.y - h / 2)));
    setMode("hand");
    net.image(blob, { x, y, w: Math.round(w), h: Math.round(h) });
  }

  /* ---------- who you are ---------- */
  function showWho() {
    const box = $("who"); box.replaceChildren();
    if (!API) { box.append("Practice board: nobody else can see this and it won't be saved"); return; }
    if (past) box.append(`Wall ${wallNo}, from the archive`, btn("Back to the current wall", () => location.href = location.pathname, "go"));
    else if (me) box.append(me.name + (frozen ? ", the wall is frozen" : ""), btn("Sign out", () => { store.set("wall-token", null); location.reload(); }));
    else box.append(btn("Sign in with Discord to post", () => location.href = API + "/login", "go"));
  }
  function showMod() {
    const on = !!(me?.mod && !past && !STREAM);
    modBox.hidden = !on; document.body.classList.toggle("hasmod", on);
    if (!on) return;
    modBox.replaceChildren();
    modBox.append(el("h2", { textContent: "Wall " + wallNo }), el("div", { className: "row" },
      btn(frozen ? "Unfreeze" : "Freeze", () => net.send({ t: "freeze", on: !frozen }), frozen ? "go" : ""),
      btn("Save and start fresh", () => confirm("Put this wall in the archive and start a blank one?") && net.send({ t: "wipe", keep: true })),
      btn("Wipe without saving", () => confirm("Delete everything on this wall for good? This can't be undone.") && net.send({ t: "wipe", keep: false }), "no")));
    if (info.walls.length) {
      modBox.append(el("h2", { textContent: "Old walls" }));
      for (const w of info.walls) modBox.append(el("div", { className: "row" },
        btn(`Wall ${w.wall}, ${new Date(w.ended).toLocaleDateString()}`, () => location.search = "?wall=" + w.wall),
        btn("Delete", () => confirm(`Delete wall ${w.wall} for good?`) && net.send({ t: "dropWall", wall: w.wall }), "no")));
    }
    if (info.bans.length) {
      modBox.append(el("h2", { textContent: "Banned" }));
      for (const b of info.bans) modBox.append(el("div", { className: "row" }, btn("Unban " + b.name, () => net.send({ t: "unban", uid: b.uid }))));
    }
  }

  /* ---------- the stream's camera ---------- */
  let showing = false, lineup = [];
  function glide(box, hi) {
    alsoShow = viewBox(cam);
    board.style.transition = "transform 1.6s ease-in-out";
    aim(box, fitZoom(), hi);
    setTimeout(() => { alsoShow = null; board.style.transition = ""; queueCull(); }, 1700);
  }
  function director() {                                      // newest post for a few seconds, then back out to everything
    lineup = lineup.filter(id => items.has(id));
    const id = lineup.pop(); lineup = lineup.slice(-3);
    if (id) { showing = true; glide(around(items.get(id)), 1); }
    else if (showing) { showing = false; glide(contents() || middle, 0.5); }
  }
  if (STREAM) setInterval(director, 6000);

  let looked = false;
  function firstLook() {                                     // start where the stuff is
    if (looked && !STREAM) return;
    looked = true;
    const all = contents() || middle, z = Math.min(innerWidth / all.w, innerHeight / all.h) * 0.86;
    if (STREAM || z > 0.07) fit(); else aim(around(newest()), 0.05, 1);
  }

  /* ---------- the stream's delay ---------- */
  const held = new Map();
  function arrive(it, now = Date.now()) {
    if (STREAM && !items.has(it.id)) {
      const wait = it.ts + STREAM_DELAY - now;
      if (held.has(it.id) || wait > 0) {
        if (!held.has(it.id)) setTimeout(() => { const h = held.get(it.id); held.delete(it.id); if (h) { draw(h); lineup.push(h.id); } }, wait);
        held.set(it.id, it);
        return;
      }
    }
    if (act && (act.id || act.hit) === it.id && act.type !== "pan") return;       // you're holding it
    draw(it);
  }

  /* ---------- the connection ---------- */
  const net = API ? (() => {
    let ws, tries = 0, skew = 0, ref = 0;
    const token = STREAM ? null : store.get("wall-token"), waiting = new Map();
    function connect() {
      ws = new WebSocket(API.replace(/^http/, "ws") + "/ws");
      ws.onopen = () => ws.send(JSON.stringify({ t: "hello", token, stream: STREAM, wall: Number(PARAMS.get("wall")) || 0 }));
      ws.onmessage = e => got(JSON.parse(e.data));
      ws.onclose = () => {
        waiting.forEach(f => f()); waiting.clear();
        if (tries++ === 1 && !STREAM) toast("Lost the connection. Trying again.");
        setTimeout(connect, Math.min(15000, 800 * 2 ** tries));
      };
    }
    const settle = r => { waiting.get(r)?.(); waiting.delete(r); };
    function got(m) {
      if (m.t === "init") {
        tries = 0; skew = m.now - Date.now();
        if (m.badToken) store.set("wall-token", null);
        clearAll(); held.clear();
        me = m.me; frozen = m.frozen; past = m.past; wallNo = m.wall;
        m.items.forEach(i => arrive(i, Date.now() + skew));
        if (!m.more) firstLook();
        showWho(); showMod();
      } else if (m.t === "more") { m.items.forEach(i => arrive(i, Date.now() + skew)); if (!m.more) firstLook(); }
      else if (m.t === "put") { arrive(m.item, Date.now() + skew); showMod(); }
      else if (m.t === "gone") { m.ids.forEach(id => { held.delete(id); drop(id); }); showMod(); }
      else if (m.t === "frozen") { frozen = m.on; showWho(); showMod(); if (frozen && !me?.mod && !STREAM) { if (mode !== "hand") setMode("hand"); } }
      else if (m.t === "reset") { clearAll(); held.clear(); wallNo = m.wall; showMod(); if (!STREAM) toast("Fresh wall."); }
      else if (m.t === "mod") { info = m; showMod(); }
      else if (m.t === "done") { settle(m.ref); }
      else if (m.t === "err") { settle(m.ref); toast(m.msg); }
    }
    connect();
    const send = o => ws.readyState === 1 ? (ws.send(JSON.stringify(o)), true) : (toast("Not connected yet. Try again in a second."), false);
    return {
      send,
      add(item, done = () => {}) { waiting.set(++ref, done); if (!send({ t: "add", item, ref })) settle(ref); },
      async image(blob, at) {
        toast("Uploading.");
        try {
          const r = await (await fetch(`${API}/image?${new URLSearchParams(at)}`, { method: "POST", headers: { Authorization: "Bearer " + token }, body: blob })).json();
          toast(r.error || "It's up.");
        } catch { toast("The upload didn't go through. Try again."); }
      },
    };
  })() : (() => {
    // Practice mode: everything stays on this page
    let seq = 0;
    const put = (it, extra) => draw({ ...it, ...extra, id: "p" + ++seq, seq, mine: true, by: "You", ts: 0 });
    me = { name: "You", mod: false };
    return {
      send(m) { if (m.t === "del") drop(m.id); },
      add(it, done = () => {}) { done(); put(it); },
      image(blob, at) { put({ kind: "image", data: {}, ...at }, { src: URL.createObjectURL(blob) }); },
    };
  })();

  aim(middle, 0.16, 0.5);
  showWho();
  if (ERR) toast(ERR);
})();
