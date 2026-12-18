import { DurableObject } from "cloudflare:workers";
import { NOPE, CORE } from "./nope.js";

/* Settings, added in the Cloudflare dashboard:
   DISCORD_CLIENT_ID      from the Discord developer portal
   DISCORD_CLIENT_SECRET  (secret) same place
   MOD_IDS                Discord user IDs of the mods, separated by commas
   GUILD_ID               optional: only members of this Discord server can post */

const W = 40000, H = 22500;                  // board size (whiteboard/board.js has the same numbers)
const MAX_IMAGE = 1_800_000;                 // bytes
const PER_USER = 200, PER_USER_IMAGES = 12, TOTAL = 6000;
const COLORS = ["#ffffff", "#ff4fc0", "#2ce8d6", "#ffe14a", "#ff6b4a", "#7dff7a", "#1769c4", "#000000"];
const MIN_ACCOUNT_DAYS = 7;
const enc = new TextEncoder();

/* ---------- login tokens ---------- */
const b64 = b => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const unb64 = s => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), c => c.charCodeAt(0));
let secret = null;                           // made once by the wall itself and kept in its storage
async function hmacKey(env) {
  secret ??= await env.WALL.get(env.WALL.idFromName("main")).signingKey();
  return crypto.subtle.importKey("raw", enc.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign", "verify"]);
}
async function sign(env, data) {
  const body = b64(enc.encode(JSON.stringify(data)));
  return body + "." + b64(await crypto.subtle.sign("HMAC", await hmacKey(env), enc.encode(body)));
}
async function verify(env, token, use) {
  try {
    const [body, sig] = String(token).split(".");
    if (!await crypto.subtle.verify("HMAC", await hmacKey(env), unb64(sig), enc.encode(body))) return null;
    const data = JSON.parse(new TextDecoder().decode(unb64(body)));
    return data.use === use && data.exp > Date.now() ? data : null;
  } catch { return null; }
}

/* ---------- the front door ---------- */
export default {
  async fetch(req, env) {
    const url = new URL(req.url), self = url.origin;
    const cors = { "Access-Control-Allow-Origin": env.SITE, "Access-Control-Allow-Headers": "Authorization, Content-Type", "Access-Control-Allow-Methods": "GET, POST, DELETE", "Vary": "Origin" };
    if (req.method === "OPTIONS") return new Response(null, { headers: cors });

    const missing = ["DISCORD_CLIENT_ID", "DISCORD_CLIENT_SECRET", "MOD_IDS"].filter(k => !env[k]);
    if (url.pathname === "/") return new Response(missing.length ? "Whiteboard server is up. Still needs: " + missing.join(", ") : "Whiteboard server is up and fully set.");

    const back = note => Response.redirect(`${env.SITE}/whiteboard/#${note}`, 302);

    if (url.pathname === "/login") {
      const nonce = crypto.randomUUID();
      const state = await sign(env, { use: "state", nonce, exp: Date.now() + 600_000 });
      const q = new URLSearchParams({ client_id: env.DISCORD_CLIENT_ID, response_type: "code", redirect_uri: self + "/callback", state, scope: env.GUILD_ID ? "identify guilds.members.read" : "identify" });
      return new Response(null, { status: 302, headers: { Location: "https://discord.com/oauth2/authorize?" + q, "Set-Cookie": `wall=${nonce}; Path=/; Max-Age=600; HttpOnly; Secure; SameSite=Lax` } });
    }

    if (url.pathname === "/callback") {
      const state = await verify(env, url.searchParams.get("state"), "state");
      if (!state || !(req.headers.get("Cookie") || "").includes("wall=" + state.nonce)) return back("error=login");
      const t = await fetch("https://discord.com/api/oauth2/token", {
        method: "POST",
        body: new URLSearchParams({ client_id: env.DISCORD_CLIENT_ID, client_secret: env.DISCORD_CLIENT_SECRET, grant_type: "authorization_code", code: url.searchParams.get("code") || "", redirect_uri: self + "/callback" }),
      });
      if (!t.ok) return back("error=login");
      const auth = { headers: { Authorization: "Bearer " + (await t.json()).access_token } };
      const me = await (await fetch("https://discord.com/api/users/@me", auth)).json();
      if (!me.id) return back("error=login");
      const born = Number(BigInt(me.id) >> 22n) + 1420070400000;
      if (Date.now() - born < MIN_ACCOUNT_DAYS * 864e5) return back("error=new");
      if (env.GUILD_ID) {
        const r = await fetch(`https://discord.com/api/users/@me/guilds/${env.GUILD_ID}/member`, auth);
        if (!r.ok || (await r.json()).pending) return back("error=member");       // pending = not let in yet
      }
      const token = await sign(env, { use: "session", id: me.id, name: (me.global_name || me.username).slice(0, 32), exp: Date.now() + 30 * 864e5 });
      return back("token=" + token);
    }

    const wall = env.WALL.get(env.WALL.idFromName("main"));
    if (url.pathname === "/ws") {
      if (req.headers.get("Origin") !== env.SITE) return new Response("Wrong site", { status: 403 });
      if (req.headers.get("Upgrade") !== "websocket") return new Response("Expected a websocket", { status: 426 });
      return wall.fetch(req);
    }
    if (url.pathname === "/image" && req.method === "POST") {
      const who = await verify(env, (req.headers.get("Authorization") || "").replace("Bearer ", ""), "session");
      const out = (o, status = 200) => Response.json(o, { status, headers: cors });
      if (!who) return out({ error: "Sign in with Discord first." }, 401);
      if (Number(req.headers.get("Content-Length")) > MAX_IMAGE) return out({ error: "That file is too big. The limit is 1.8 MB." }, 413);
      const bytes = await req.arrayBuffer();
      if (bytes.byteLength > MAX_IMAGE) return out({ error: "That file is too big. The limit is 1.8 MB." }, 413);
      const r = await wall.addImage(who, bytes, { x: +url.searchParams.get("x"), y: +url.searchParams.get("y"), w: +url.searchParams.get("w"), h: +url.searchParams.get("h") });
      return out(r, r.error ? 400 : 200);
    }
    if (url.pathname === "/dot") {
      const d = await wall.dot();
      return Response.json(d, { status: d.error ? 503 : 200, headers: { ...cors, "Cache-Control": "no-store" } });
    }
    if (url.pathname === "/guestbook") {
      const out = (o, status = 200) => Response.json(o, { status, headers: { ...cors, "Cache-Control": "no-store" } });
      const who = await verify(env, (req.headers.get("Authorization") || "").replace("Bearer ", ""), "session");
      if (req.method === "GET") {
        const page = await wall.gbList(Number(url.searchParams.get("before")) || 0, who?.id, url.searchParams.has("hit"));
        page.ticket = await sign(env, { use: "guestbook", n: crypto.randomUUID(), at: Date.now(), exp: Date.now() + 2 * 36e5 });
        return out(page);
      }
      if (req.headers.get("Origin") !== env.SITE) return out({ error: "Wrong site." }, 403);
      let b; try { b = await req.json(); } catch { return out({ error: "That didn't work." }, 400); }
      if (req.method === "DELETE") return out(await wall.gbDelete(who?.id, Number(b.id), !!b.all));
      if (req.method === "POST") {
        // No login here, so the visitor's browser does a second of busywork instead. Dull for spam bots.
        const t = await verify(env, b.ticket, "guestbook");
        if (!t) return out({ error: "The page sat open too long. Reload it and sign again.", reload: true }, 400);
        if (b.website || Date.now() - t.at < 2500) return out({ error: "Too fast. Take a breath and try again." }, 400);
        const h = new Uint8Array(await crypto.subtle.digest("SHA-256", enc.encode(t.n + ":" + b.work)));
        if (h[0] || h[1] >> 2) return out({ error: "Your browser couldn't finish the bot check. Reload and try again.", reload: true }, 400);
        // Only a scrambled version of the address is kept, and only for a day
        const ip = b64(await crypto.subtle.sign("HMAC", await hmacKey(env), enc.encode("ip " + (req.headers.get("CF-Connecting-IP") || "")))).slice(0, 22);
        const r = await wall.gbSign(ip, t.n, b);
        return out(r, r.error ? 400 : 200);
      }
      return out({ error: "No." }, 405);
    }
    const m = url.pathname.match(/^\/image\/([a-f0-9]{32})$/);
    if (m) {
      const img = await wall.getImage(m[1]);
      if (!img) return new Response("Gone", { status: 404 });
      return new Response(img.bytes, { headers: { "Content-Type": img.type, "X-Content-Type-Options": "nosniff", "Content-Security-Policy": "default-src 'none'; sandbox", "Cache-Control": "private, max-age=300" } });
    }
    return new Response("Not found", { status: 404 });
  },
};

/* ---------- checks ---------- */
const num = (v, lo, hi) => Number.isFinite(v) ? Math.min(hi, Math.max(lo, Math.round(v))) : null;
const newId = () => [...crypto.getRandomValues(new Uint8Array(16))].map(b => b.toString(16).padStart(2, "0")).join("");
function imageType(buf) {
  const b = new Uint8Array(buf.slice(0, 12)), s = String.fromCharCode(...b);
  if (s.startsWith("\x89PNG")) return "image/png";
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return "image/jpeg";
  if (s.startsWith("GIF8")) return "image/gif";
  if (s.startsWith("RIFF") && s.slice(8) === "WEBP") return "image/webp";
  return null;
}
function hash(s) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619) >>> 0;
  return h;
}
function notAllowed(text) {
  if (/https?:|www\.|\b[\w-]+\.(com|net|org|gg|io|xyz|ru)\b/i.test(text) || /\d{3}.?\d{3}.?\d{4}/.test(text)) return true;
  const plain = text.toLowerCase().replace(/[013457@$]/g, c => ({ 0: "o", 1: "i", 3: "e", 4: "a", 5: "s", 7: "t", "@": "a", $: "s" }[c]));
  const words = plain.split(/\s+/).map(w => w.replace(/[^a-z]/g, ""));
  words.push(plain.replace(/[^a-z]/g, ""));
  words.push(...words.map(w => w.replace(/([aeiou])\1+/g, "$1")));       // stretched-out vowels
  if (words.some(w => CORE.sizes.some(n => { for (let i = 0; i + n <= w.length; i++) if (CORE.set.has(hash(w.slice(i, i + n)))) return true; return false; }))) return true;
  return words.some(w => { const q = w.replace(/(.)\1+/g, "$1"); return [w, w.replace(/s$/, ""), q, q.replace(/s$/, "")].some(x => NOPE.has(hash(x))); });
}

/* ---------- the wall itself ---------- */
export class Wall extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.sql = ctx.storage.sql;
    this.sql.exec(`
      CREATE TABLE IF NOT EXISTS items (seq INTEGER PRIMARY KEY AUTOINCREMENT, id TEXT UNIQUE, wall INTEGER, uid TEXT, name TEXT, kind TEXT, x INTEGER, y INTEGER, w INTEGER, h INTEGER, data TEXT, ts INTEGER);
      CREATE INDEX IF NOT EXISTS by_wall ON items (wall, uid);
      CREATE TABLE IF NOT EXISTS images (id TEXT PRIMARY KEY, type TEXT, bytes BLOB);
      CREATE TABLE IF NOT EXISTS bans (uid TEXT PRIMARY KEY, name TEXT);
      CREATE TABLE IF NOT EXISTS walls (wall INTEGER PRIMARY KEY, ended INTEGER);
      CREATE TABLE IF NOT EXISTS meta (k TEXT PRIMARY KEY, v TEXT);
      CREATE TABLE IF NOT EXISTS guestbook (id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT, place TEXT, mood INTEGER, text TEXT, ts INTEGER, ip TEXT);
      CREATE TABLE IF NOT EXISTS tickets (n TEXT PRIMARY KEY, ts INTEGER);`);
    this.rate = new Map();
    secret = this.signingKey();
  }
  signingKey() {
    let k = this.meta("key");
    if (!k) this.setMeta("key", k = newId() + newId());
    return k;
  }
  rows(q, ...a) { return this.sql.exec(q, ...a).toArray(); }
  meta(k, d) { return this.rows("SELECT v FROM meta WHERE k=?", k)[0]?.v ?? d; }
  setMeta(k, v) { this.sql.exec("INSERT INTO meta VALUES (?,?) ON CONFLICT(k) DO UPDATE SET v=excluded.v", k, String(v)); }
  get wall() { return Number(this.meta("wall", 1)); }
  get frozen() { return this.meta("frozen", "0") === "1"; }
  isMod(uid) { return !!uid && (this.env.MOD_IDS || "").split(",").map(s => s.trim()).includes(uid); }
  banned(uid) { return this.rows("SELECT 1 FROM bans WHERE uid=?", uid).length > 0; }

  /* only mods get user IDs */
  view(r, who) {
    const mine = !!who.uid && r.uid === who.uid;
    const o = { id: r.id, seq: r.seq, kind: r.kind, x: r.x, y: r.y, w: r.w, h: r.h, data: JSON.parse(r.data), by: r.name, ts: r.ts };
    if (mine) o.mine = true;
    if (who.mod) o.uid = r.uid;
    return o;
  }
  send(ws, o) { try { ws.send(JSON.stringify(o)); } catch {} }
  all(fn) {
    for (const ws of this.ctx.getWebSockets()) {
      const who = ws.deserializeAttachment();
      if (who?.ready && !who.past) fn(ws, who);
    }
  }
  put(r) { this.all((ws, who) => this.send(ws, { t: "put", item: this.view(r, who) })); }
  item(id) { return this.rows("SELECT * FROM items WHERE id=? AND wall=?", id, this.wall)[0]; }
  remove(rows) {
    for (const r of rows) {
      this.sql.exec("DELETE FROM items WHERE id=?", r.id);
      if (r.kind === "image") this.sql.exec("DELETE FROM images WHERE id=?", r.id);
    }
    if (rows.length) this.all(ws => this.send(ws, { t: "gone", ids: rows.map(r => r.id) }));
  }
  modInfo() {
    return { t: "mod", bans: this.rows("SELECT uid, name FROM bans"), walls: this.rows("SELECT wall, ended FROM walls ORDER BY wall DESC") };
  }
  tellMods() { this.all((ws, who) => { if (who.mod) this.send(ws, this.modInfo()); }); }

  /* why a person can't post right now, or null */
  blocked(uid, kind) {
    if (this.banned(uid)) return "You can't post on the wall.";
    if (this.frozen && !this.isMod(uid)) return "The wall is frozen right now. Try again in a bit.";
    const now = Date.now(), b = this.rate.get(uid) || { n: 12, t: now };
    b.n = Math.min(12, b.n + (now - b.t) / 900);
    b.t = now;
    this.rate.set(uid, b);
    if (b.n < 1) return "Slow down a little.";
    b.n--;
    if (this.isMod(uid)) return null;
    const c = this.rows("SELECT COUNT(*) n, SUM(kind='image') i FROM items WHERE wall=? AND uid=?", this.wall, uid)[0];
    if (c.n >= PER_USER) return "You've hit the limit for this wall. Delete something to make room.";
    if (kind === "image" && c.i >= PER_USER_IMAGES) return "That's the most images one person can post on a wall.";
    if (this.rows("SELECT COUNT(*) n FROM items WHERE wall=?", this.wall)[0].n >= TOTAL) return "The wall is full.";
    return null;
  }
  insert(who, kind, x, y, w, h, data, id = newId()) {
    this.sql.exec("INSERT INTO items (id,wall,uid,name,kind,x,y,w,h,data,ts) VALUES (?,?,?,?,?,?,?,?,?,?,?)", id, this.wall, who.id, who.name, kind, x, y, w, h, JSON.stringify(data), Date.now());
    const r = this.item(id);
    this.put(r);
    return r;
  }

  async addImage(who, bytes, at) {
    const type = imageType(bytes);
    if (!type) return { error: "Only PNG, JPG, GIF and WebP images work." };
    const no = this.blocked(who.id, "image");
    if (no) return { error: no };
    const w = num(at.w, 40, 2400) ?? 600, h = num(at.h, 20, 2400) ?? 400;
    const x = num(at.x, 0, W - 40) ?? 0, y = num(at.y, 0, H - 20) ?? 0;
    const id = newId();
    this.sql.exec("INSERT INTO images VALUES (?,?,?)", id, type, bytes);
    this.insert(who, "image", x, y, w, h, {}, id);
    return { ok: true };
  }
  getImage(id) { return this.rows("SELECT type, bytes FROM images WHERE id=?", id)[0] || null; }

  /* ---------- the GCP dot ----------
     Same math as dot.js in the GCP-Dot-replacement repo. One reading at most every 90 seconds, shared by everybody. */
  async dot() {
    const now = Date.now(), last = JSON.parse(this.meta("dot", "null"));
    if (last && now - last.at < 9e4) return last;
    if (now < (this.dotRest || 0)) return last && now - last.at < 9e5 ? last : { error: "The dot's sources aren't answering." };
    this.dotBusy ??= this.readDot(last).finally(() => { this.dotBusy = null; });
    if (last && now - last.at < 6e5) { this.ctx.waitUntil(this.dotBusy.catch(() => {})); return last; }   // recent enough: answer now, refresh behind it
    try { return await this.dotBusy; } catch { return { error: "The dot's sources aren't answering." }; }
  }
  async readDot(last) {
    const get = async u => { const r = await fetch(u, { signal: AbortSignal.timeout(8000), headers: { Accept: "application/json" } }); if (!r.ok) throw new Error(r.status); return r.json(); };
    const drand = async chain => { const hex = (await get(`https://api.drand.sh/${chain}/public/latest`)).randomness; if (!/^[0-9a-f]{64}$/.test(hex)) throw new Error("bad"); return hex.match(/../g).map(h => parseInt(h, 16)); };
    const names = ["ANU quantum lab", "drand quicknet", "drand default"];
    const got = await Promise.allSettled([
      get("https://qrng.anu.edu.au/API/jsonI.php?length=64&type=uint8").then(j => { if (!j.success || j.data?.length < 32) throw new Error("no data"); return j.data; }),
      drand("52db9ba70e0cc0f6eaf7803dd07447a1f5477735fd3f661792ba94600c84e971"),
      drand("8990e7a9aaed2ffed73dbd7092123d6f289930540d7651336225dc172e51b2ce")
    ]);
    const ok = got.flatMap((g, i) => g.status === "fulfilled" ? [i] : []), bytes = ok.map(i => got[i].value);
    if (bytes.length < 2) { this.dotRest = Date.now() + 6e4; throw new Error("not enough sources"); }
    const sd = Math.sqrt((256 * 256 - 1) / 12), z = bytes.map(a => a.map(b => (b - 127.5) / sd)), len = Math.min(...z.map(a => a.length));
    let sum = 0, n = 0;
    for (let t = 0; t < len; t++) for (let i = 0; i < z.length; i++) for (let j = i + 1; j < z.length; j++) { sum += z[i][t] * z[j][t]; n++; }
    const at = Date.now(), recent = [...(last?.recent || []).filter(r => at - r[0] < 9e5), [at, sum / Math.sqrt(n)]].slice(-5);   // smoothed over the last five readings
    const smooth = recent.reduce((s, r) => s + r[1], 0) / recent.length;
    const x = Math.abs(smooth) / Math.SQRT2, t = 1 / (1 + 0.3275911 * x);
    const erf = 1 - ((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x);
    const seed = b64(await crypto.subtle.digest("SHA-256", new Uint8Array(bytes.flat())));
    const d = { p: 0.5 * (1 + Math.sign(smooth) * erf), z: smooth, at, sources: ok.map(i => names[i]), seed, recent };
    this.setMeta("dot", JSON.stringify(d));
    return d;
  }

  /* ---------- guestbook ---------- */
  gbList(before, uid, hit) {
    if (hit) this.setMeta("hits", Number(this.meta("hits", 0)) + 1);
    const rows = this.rows("SELECT id, name, place, mood, text, ts FROM guestbook WHERE id < ? ORDER BY id DESC LIMIT 21", before || 1e15);
    return { entries: rows.slice(0, 20), more: rows.length > 20, hits: Number(this.meta("hits", 0)), total: this.rows("SELECT COUNT(*) n FROM guestbook")[0].n, mod: this.isMod(uid) };
  }
  gbSign(ip, ticket, b) {
    const now = Date.now(), day = now - 864e5, hour = now - 36e5;
    this.sql.exec("UPDATE guestbook SET ip = NULL WHERE ts < ?", day);
    this.sql.exec("DELETE FROM tickets WHERE ts < ?", day);
    const line = (v, n) => String(v ?? "").replace(/[\u0000-\u001f\u007f\u200b-\u200f\u2028-\u202e\u2066-\u2069]+/g, " ").trim().slice(0, n);
    const name = line(b.name, 30) || "Anonymous", place = line(b.place, 40), mood = num(Number(b.mood), 0, 7) ?? 0;
    const text = String(b.text ?? "").split(/\r?\n/).map(l => line(l, 500)).join("\n").replace(/\n{3,}/g, "\n\n").trim().slice(0, 500);
    if (!text) return { error: "You have to write something. That's the whole idea." };
    if ([name, place, text].some(notAllowed)) return { error: "Slurs, links and phone numbers don't go in the guestbook." };
    if (this.rows("SELECT 1 FROM tickets WHERE n=?", ticket).length) return { error: "You already signed with this page. Reload it to sign again.", reload: true };
    const mine = t => this.rows("SELECT COUNT(*) n FROM guestbook WHERE ip=? AND ts>?", ip, t)[0].n;
    if (this.rows("SELECT v FROM meta WHERE k=?", "gbban " + ip).some(x => Number(x.v) > now)) return { error: "You can't sign the guestbook right now." };
    if (mine(hour) >= 3 || mine(day) >= 8) return { error: "You've signed plenty. Come back later." };
    if (this.rows("SELECT COUNT(*) n FROM guestbook WHERE ts>?", hour)[0].n >= 80) return { error: "The guestbook is swamped. Try again in a while." };
    if (this.rows("SELECT 1 FROM guestbook WHERE text=? AND ts>?", text, day).length) return { error: "Somebody already wrote exactly that today." };
    this.sql.exec("INSERT INTO tickets VALUES (?,?)", ticket, now);
    this.sql.exec("INSERT INTO guestbook (name,place,mood,text,ts,ip) VALUES (?,?,?,?,?,?)", name, place, mood, text, now, ip);
    return { ok: true };
  }
  gbDelete(uid, id, all) {
    if (!this.isMod(uid)) return { error: "Mods only." };
    const r = this.rows("SELECT ip FROM guestbook WHERE id=?", id)[0];
    if (!r) return { ok: true };
    if (all && r.ip) {                                        // everything from that visitor today, and a day off
      this.sql.exec("DELETE FROM guestbook WHERE ip=?", r.ip);
      this.sql.exec("DELETE FROM meta WHERE k LIKE 'gbban %' AND CAST(v AS INTEGER) < ?", Date.now());
      this.setMeta("gbban " + r.ip, Date.now() + 864e5);
    } else this.sql.exec("DELETE FROM guestbook WHERE id=?", id);
    return { ok: true };
  }

  async fetch() {
    const { 0: client, 1: server } = new WebSocketPair();
    this.ctx.acceptWebSocket(server);
    server.serializeAttachment({});
    return new Response(null, { status: 101, webSocket: client });
  }
  async webSocketClose(ws) { try { ws.close(); } catch {} }

  async webSocketMessage(ws, raw) {
    if (typeof raw !== "string" || raw.length > 20_000) return;
    let m; try { m = JSON.parse(raw); } catch { return; }
    let who = ws.deserializeAttachment() || {};

    if (m.t === "hello") {
      const s = m.token ? await verify(this.env, m.token, "session") : null;
      const now = this.wall, past = Number.isInteger(m.wall) && m.wall > 0 && m.wall < now ? m.wall : 0;
      who = { ready: true, past, uid: s?.id, name: s?.name, mod: !m.stream && this.isMod(s?.id) };
      if (m.stream) who.uid = undefined;
      ws.serializeAttachment(who);
      const items = this.rows("SELECT * FROM items WHERE wall=? ORDER BY seq", past || now).map(r => this.view(r, who));
      const first = items.splice(0, 150);          // big walls go out in pieces
      this.send(ws, { t: "init", wall: past || now, past: !!past, me: s && !m.stream ? { name: s.name, mod: who.mod, banned: this.banned(s.id) } : null, badToken: !!m.token && !s, frozen: this.frozen, items: first, more: items.length > 0, now: Date.now() });
      while (items.length) this.send(ws, { t: "more", items: items.splice(0, 150), more: items.length > 0 });
      if (who.mod) this.send(ws, this.modInfo());
      return;
    }
    if (!who.ready || who.past || !who.uid) return;
    const user = { id: who.uid, name: who.name }, err = msg => this.send(ws, { t: "err", msg, ref: m.ref });

    if (m.t === "add") {
      const i = m.item || {}, x = num(i.x, 0, W), y = num(i.y, 0, H), d = i.data || {};
      if (x === null || y === null || !COLORS.includes(d.c)) return err("That didn't work.");
      let data;
      if (i.kind === "ink") {
        if (!Array.isArray(d.p) || d.p.length < 2 || d.p.length > 1200 || d.p.length % 2) return err("That line is too long.");
        const p = d.p.map((v, k) => num(v, k % 2 ? -y : -x, k % 2 ? H - y : W - x));
        if (p.includes(null)) return err("That didn't work.");
        data = { c: d.c, s: [6, 14, 36].includes(d.s) ? d.s : 14, p };
      } else if (i.kind === "text") {
        const text = String(d.text || "").replace(/\s+\n/g, "\n").trim().slice(0, 280);
        if (!text) return;
        data = { c: d.c, s: [48, 90, 180].includes(d.s) ? d.s : 90, text };
        if (!who.mod && notAllowed(text)) return err("Slurs, links and phone numbers don't go on the wall.");
      } else return;
      const no = this.blocked(who.uid, i.kind);
      if (no) return err(no);
      this.insert(user, i.kind, x, y, 0, 0, data);
      this.send(ws, { t: "done", ref: m.ref });
      return;
    }

    if (m.t === "move" || m.t === "del") {
      const r = this.item(String(m.id));
      if (!r || (r.uid !== who.uid && !who.mod)) return;
      if (m.t === "del") return this.remove([r]);
      if (!who.mod && (this.frozen || this.banned(who.uid))) return this.put(r);
      const x = num(m.x, 0, W), y = num(m.y, 0, H);
      if (x === null || y === null) return;
      let w = r.w, h = r.h;
      if (r.kind === "image" && Number.isFinite(m.w)) { w = num(m.w, 40, 2400); h = Math.max(1, Math.round(r.h * w / r.w)); }
      this.sql.exec("UPDATE items SET x=?, y=?, w=?, h=? WHERE id=?", x, y, w, h, r.id);
      return this.put(this.item(r.id));
    }

    if (!who.mod || !this.isMod(who.uid)) return;
    if (m.t === "clearUser" || m.t === "ban") {
      const uid = String(m.uid);
      if (this.isMod(uid)) return err("That person is a mod.");
      const theirs = this.rows("SELECT * FROM items WHERE wall=? AND uid=?", this.wall, uid);
      if (m.t === "ban") this.sql.exec("INSERT OR REPLACE INTO bans VALUES (?,?)", uid, theirs[0]?.name || uid);
      this.remove(theirs);
      this.tellMods();
    } else if (m.t === "unban") {
      this.sql.exec("DELETE FROM bans WHERE uid=?", String(m.uid));
      this.tellMods();
    } else if (m.t === "freeze") {
      this.setMeta("frozen", m.on ? 1 : 0);
      this.all(s => this.send(s, { t: "frozen", on: !!m.on }));
    } else if (m.t === "wipe") {
      const old = this.wall;
      if (m.keep) this.sql.exec("INSERT OR REPLACE INTO walls VALUES (?,?)", old, Date.now());
      else this.remove(this.rows("SELECT * FROM items WHERE wall=?", old));
      this.setMeta("wall", old + 1);
      this.all(s => this.send(s, { t: "reset", wall: old + 1 }));
      this.tellMods();
    } else if (m.t === "dropWall") {
      const n = Number(m.wall);
      if (n >= this.wall) return;
      for (const r of this.rows("SELECT id FROM items WHERE wall=? AND kind='image'", n)) this.sql.exec("DELETE FROM images WHERE id=?", r.id);
      this.sql.exec("DELETE FROM items WHERE wall=?", n);
      this.sql.exec("DELETE FROM walls WHERE wall=?", n);
      this.tellMods();
    }
  }
}
