// The guestbook. Entries live on the same server as the whiteboard.
(() => {
  const API = (window.WALL_API || "").replace(/\/$/, "");
  const $ = id => document.getElementById(id);
  const el = (tag, props = {}, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids); return n; };
  let token = null; try { token = localStorage.getItem("wall-token"); } catch {}
  const auth = token ? { Authorization: "Bearer " + token } : {};

  /* Moods: 14 by 14 pixel faces. eyes, mouth, color */
  const MOODS = [["Happy", "#ffe14a", "smile"], ["Sad", "#6cf", "frown"], ["Angry", "#f55", "angry"], ["Cool", "#ffe14a", "shades"], ["Shocked", "#ffb347", "oh"], ["Sleepy", "#b9f", "sleep"], ["Alien", "#6f6", "alien"], ["Enlightened", "#f9f", "eye"]];
  function face(i) {
    const c = el("canvas", { width: 14, height: 14, className: "face", title: MOODS[i][0] }), g = c.getContext("2d");
    const px = (col, ...p) => { g.fillStyle = col; for (const [x, y, w = 1, h = 1] of p) g.fillRect(x, y, w, h); };
    const [, col, k] = MOODS[i];
    for (let y = 0; y < 14; y++) for (let x = 0; x < 14; x++) { const d = Math.hypot(x - 6.5, y - 6.5); if (d < 7) px(d > 5.9 ? "#000" : col, [x, y]); }
    if (k === "smile") px("#000", [4, 4, 1, 2], [9, 4, 1, 2], [3, 8], [10, 8], [4, 9], [9, 9], [5, 10, 4, 1]);
    if (k === "frown") px("#000", [4, 4, 1, 2], [9, 4, 1, 2], [5, 8, 4, 1], [4, 9], [9, 9], [3, 10], [10, 10]);
    if (k === "angry") px("#000", [3, 3], [4, 4], [10, 3], [9, 4], [4, 5, 1, 1], [9, 5, 1, 1], [4, 9, 6, 1]);
    if (k === "shades") px("#000", [2, 4, 10, 1], [3, 5, 3, 2], [8, 5, 3, 2], [4, 9], [5, 10, 4, 1], [9, 9]);
    if (k === "oh") px("#000", [4, 4, 1, 2], [9, 4, 1, 2], [6, 8, 2, 3], [5, 9, 4, 1]);
    if (k === "sleep") px("#000", [3, 5, 3, 1], [8, 5, 3, 1], [6, 9, 2, 1]);
    if (k === "alien") px("#000", [3, 4, 2, 1], [3, 5, 3, 2], [9, 4, 2, 1], [8, 5, 3, 2], [6, 10, 2, 1]);
    if (k === "eye") { px("#fff", [4, 5, 6, 3], [5, 4, 4, 5]); px("#000", [6, 5, 2, 3], [5, 10, 4, 1]); }
    c.setAttribute("role", "img"); c.setAttribute("aria-label", MOODS[i][0]);
    return c;
  }
  let mood = 0;
  const moodBtns = MOODS.map(([name], i) => {
    const b = el("button", { type: "button", title: name, onclick: () => pick(i) }, face(i));
    b.setAttribute("role", "radio"); b.setAttribute("aria-label", name);
    $("moods").append(b);
    return b;
  });
  function pick(i) { mood = i; moodBtns.forEach((b, k) => b.setAttribute("aria-checked", String(k === i))); }
  pick(0);

  function entry(e, mod) {
    const left = el("td", {}, el("div", { className: "who", textContent: e.name }), face(e.mood in MOODS ? e.mood : 0));
    if (e.place) left.append(el("div", { textContent: "from " + e.place }));
    left.append(el("div", { className: "when", textContent: new Date(e.ts).toLocaleString([], { dateStyle: "medium", timeStyle: "short" }) }));
    const right = el("td", {}, el("div", { className: "txt", textContent: e.text }));
    if (mod) right.append(
      el("button", { type: "button", textContent: "Delete", onclick: () => zap(e.id, false) }),
      el("button", { type: "button", textContent: "Delete all from them today", onclick: () => confirm(`Delete everything ${e.name} wrote today and block them for a day?`) && zap(e.id, true) }));
    return el("table", { className: "entry" }, el("tbody", {}, el("tr", {}, left, right)));
  }
  let ticket = null, oldest = 0;
  const ask = (path, opts = {}) => fetch(API + "/guestbook" + path, { ...opts, headers: { ...auth, ...(opts.body ? { "Content-Type": "application/json" } : {}) } }).then(r => r.json());
  async function load(more) {
    let first = false; try { first = !more && !sessionStorage.getItem("gb-hit"); if (first) sessionStorage.setItem("gb-hit", "1"); } catch {}
    try {
      const d = await ask("?" + (more ? "before=" + oldest : first ? "hit" : ""));
      if (!more) $("entries").replaceChildren();
      d.entries.forEach(e => { $("entries").append(entry(e, d.mod)); oldest = e.id; });
      $("more").hidden = !d.more;
      ticket = d.ticket;
      $("counter").replaceChildren(...String(d.hits).padStart(6, "0").split("").map(n => el("b", { textContent: n })));
      $("total").textContent = d.total ? `${d.total} ${d.total === 1 ? "person has" : "entries"}${d.total === 1 ? " signed" : " so far"}` : "Nobody has signed yet. Be the first!!!";
    } catch { $("msg").textContent = "The guestbook isn't answering. Try reloading the page."; }
  }
  async function zap(id, all) { const r = await ask("", { method: "DELETE", body: JSON.stringify({ id, all }) }); if (r.error) alert(r.error); load(); }
  $("more").onclick = () => load(true);

  /* The bot check: find a number whose hash starts with enough zeros */
  async function work(t) {
    const n = JSON.parse(atob(t.split(".")[0].replace(/-/g, "+").replace(/_/g, "/"))).n, enc = new TextEncoder();
    for (let k = 0; ; k += 64) {
      const hs = await Promise.all(Array.from({ length: 64 }, (_, i) => crypto.subtle.digest("SHA-256", enc.encode(n + ":" + (k + i)))));
      const i = hs.findIndex(h => { const b = new Uint8Array(h); return !b[0] && !(b[1] >> 2); });
      if (i >= 0) return k + i;
    }
  }
  $("form").addEventListener("submit", async e => {
    e.preventDefault();
    const f = e.target, data = { name: f.name.value, place: f.place.value, text: f.text.value, website: f.website.value, mood };
    if (!ticket) return;
    $("go").disabled = true; $("msg").textContent = "Dialing up. Please hold.";
    try {
      const w = await work(ticket);
      const r = await ask("", { method: "POST", body: JSON.stringify({ ...data, ticket, work: w }) });
      if (r.error) $("msg").textContent = r.error;
      else { f.text.value = ""; $("msg").textContent = "Thank you for signing!!!"; }
      if (!r.error || r.reload) await load();
    } catch { $("msg").textContent = "That didn't go through. Try again."; }
    $("go").disabled = false;
  });
  $("form").addEventListener("reset", () => pick(0));
  if (API) load(); else $("msg").textContent = "The guestbook isn't connected yet.";
})();
