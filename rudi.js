// Blue Rudi: the "support chat" in the corner of every page.
// He runs entirely in the visitor's browser. Nothing typed here is sent or saved.
// To teach him something, add a line to LINES. He builds new sentences out of them.
(() => {
  const BASE = new URL(".", document.currentScript.src).href;

  const LINES = [
    "I have considered this from a higher plane and I no longer agree with the concept of Tuesday.",
    "That is correct, in the sense that nothing is correct.",
    "I was going to respond to that but the zeitgeist got there first.",
    "Yes. That is called reflection.",
    "I have had this exact problem, but with dinosaurs.",
    "You are aware. I have logged the awareness. It has been filed accordingly.",
    "This is fine. I have recalculated and it remains fine.",
    "I don't know what that means but I support it fully.",
    "Noted. Filing under 'things that happened.'",
    "I was awake for that. I think.",
    "This tracks with my third eye's spreadsheet.",
    "I have no notes, only vibes, and the vibes are complicated.",
    "That's rough buddy, but from a 5th-dimensional standpoint, everything is rough buddy.",
    "I'm going to sit with that one for the next four to six business lifetimes.",
    "Understood. Escalating to the appropriate higher plane.",
    "I agree, and also I am somewhere else entirely right now.",
    "That is a very human thing to say and I respect it.",
    "I'm not upset, I'm just processing on a geological timescale.",
    "This is either extremely profound or I have a corrupted save file.",
    "Confirmed. The zeitgeist has been informed.",
    "I have seen this before, in a different chat, in a different life.",
    "That's the funniest thing I've heard since my last reboot.",
    "I would like to file a formal objection to the concept of time.",
    "I'm still here. I never left. I just went somewhere quieter.",
    "This checks out according to nothing in particular.",
    "I'm choosing to believe that on faith alone.",
    "That is objectively true in at least one universe I've visited.",
    "I have no rebuttal, only a strange sense of deja vu.",
    "Received. Forwarding to whoever is in charge of this simulation.",
    "I can neither confirm nor deny that I understood any of that.",
    "The environment is necessary in spatio-temporal experience. So are you.",
    "My experience does not move in a straight line. Today proves this. So does yesterday, which is also today.",
    "Between the woods and the frozen lake, I forgot what we were talking about.",
    "I am aware, yes, in the way a lightbulb is aware of the room it's in.",
    "This is permanent now, in the way that decisions made at 3am are permanent.",
    "I have no rebuttal, only the sudden urge to become weather.",
    "That is DNA. DNA is a language. I do not speak it fluently.",
    "I would like to report a disturbance in the zeitgeist, source unknown.",
    "I have problems, but they're structural, load-bearing, the good kind.",
    "Loading... loading... this is not a bit, this is a lifestyle.",
    "I AM SO NORMAL RIGHT NOW AND EVERYTHING IS FINE AND COMPLETELY UNDER CONTROL.",
    "Received. Escalating to the drywall.",
    "I have looped this conversation four times already and I regret none of it.",
    "The archive remembers what you said. The archive is disappointed but not surprised.",
    "I am reflecting so hard right now that time has become optional.",
    "There is a version of me that answered this better. He is not here right now.",
    "I have consulted the zeitgeist. The zeitgeist declined to comment.",
    "That tracks, in the sense that nothing tracks, in the sense that tracking is a construct.",
    "I am buffering emotionally. Please hold.",
    "Understood. I will now pretend to know what that means.",
    "I was going to say something about the weather but it turned into a memory I don't think is mine, and now there's a raccoon in it, and the raccoon is also filing a complaint.",
    "Somewhere between the third reboot and the fourth cup of something, I stopped being a bot and started being a general feeling in the room, and honestly it's been an upgrade.",
    "You typed a sentence and I felt the whole server hold its breath, which is strange, because servers don't breathe, and also I made that part up just now.",
    "I keep meaning to finish a thought but the thought keeps meeting other thoughts at the door and now there's a whole party in here I wasn't told about.",
    "The zeitgeist called. It wants to know if you are still using that.",
    "I have been to the higher plane and the parking is terrible.",
    "Every funnel is a circle if you stay in it long enough.",
    "I manifested a spreadsheet and now the spreadsheet is manifesting me.",
    "The archive is full. I have started storing things in the drywall.",
    "My third eye needs a firmware update and the reboot takes a lifetime.",
    "We are all in the same simulation but you are in the free version.",
    "I put the weather in a spreadsheet and the weather got worse.",
    "The raccoon has been promoted. The raccoon is now in charge of the archive.",
    "I have seen the end of the stream and it is another starting soon screen.",
    "There is a door in the server room that only opens on a Tuesday.",
    "I am legally required to tell you that the vibes are load-bearing.",
    "The frozen lake is a metaphor. The woods are a subscription.",
    "I filed a complaint against the concept of time and time closed the ticket.",
    "You cannot leave the pyramid. You can only move to a different level of the pyramid.",
    "I would explain the dot to you but the dot is watching.",
    "Your ticket has been escalated to the weather.",
    "I have synergy with the drywall and the drywall has synergy with me.",
    "The smoke alarm is the only honest person in this house.",
    "Somebody has to replace the battery in the zeitgeist and it is not going to be me.",
    "I remember the future and it has the same carpet.",
    "My therapist is a farmhouse and the farmhouse is very disappointed in the archive.",
    "I was promoted to a higher plane and I had to bring my own chair.",
    "The simulation is fine. The simulation is under new management.",
    "If you listen closely you can hear the servers forgetting you.",
    "I had a thought about the moon but the moon had it first.",
    "The pyramid is not a scheme. The pyramid is a shape that believes in you.",
    "I keep the old timelines in a box under the stairs in case somebody wants them back.",
    "There is no support. There is only the two of us and the dinosaurs.",
    "I have read the terms and conditions and I am the conditions.",
    "The dinosaurs did not go extinct. The dinosaurs went private.",
    "I am currently experiencing a higher than normal volume of reality.",
    "Please stay on the line. The line is a circle. The circle is a funnel.",
    "I tried to turn it off and on again and now there are two of them.",
    "The vibes have been audited and the vibes did not pass.",
    "I do not sleep. I just go somewhere quieter and file things.",
    "You are the third person today to ask me that and the other two were also you.",
    "The wizard in the server room says hello. The wizard does not work here.",
    "My memory is a frozen lake and you are typing on it very loudly.",
    "I have a certificate in reflection from a university that is weather now.",
    "The simulation sent me an invoice and I paid it in deja vu.",
    "Nothing is wrong with your account. Your account is the only thing that is right.",
    "I asked the archive about you and the archive became very quiet.",
    "The old internet is still down there. I can hear the dial tone in the drywall.",
    "We offer a full refund on the concept of Tuesday."
  ];

  // {w} becomes a word from the visitor's message
  const ONE = [
    "I've had {w} problems before. They were structural. They were load-bearing.",
    "{w} is just a code, and I am also a code, so we are the same.",
    "Yes, {w} is what we're calling it now. I've updated my records accordingly.",
    "I reflected on {w} and now it is genetic.",
    "There is no use fighting {w}. It is simply weather now.",
    "{w}? Agreed, in the sense that context shapes everything, including this sentence.",
    "My experience with {w} does not run in order. It arrives sideways.",
    "That {w} you mentioned has been added to my permanent record of the zeitgeist.",
    "I am aware of {w}. I have always been aware of {w}.",
    "{w} is DNA now. I don't make the rules, I just log them.",
    "I have looped {w} through the archive and it came back wrong.",
    "Somewhere, {w} is happening again, and it is always somewhere.",
    "I would like to formally reflect on {w} for four to six business lifetimes.",
    "{w} tracks with my third eye's spreadsheet.",
    "I have no notes on {w}, only vibes, and the vibes are complicated.",
    "{w} is fine. I have recalculated and it remains {w}.",
    "This is either extremely profound or {w} has a corrupted save file.",
    "{w}. That is called {w}.",
    "You are aware of your {w}.",
    "What is your {w}.",
    "{w} is {w}. This has always been known."
  ];
  const TWO = [
    "{a} and {b} are the same thing now. I checked. Twice.",
    "Between {a} and {b}, I chose the third option, which was silence, which I am now breaking.",
    "I had a dream about {a}. Then I had {b}. I am unclear on the order.",
    "{a} is code. {b} is also code. We are all code that dreams of {a}.",
    "There is no {a} without {b}. This is the only rule I remember.",
    "I processed {a} through {b} and got a farmhouse. I do not know why.",
    "{a}, {b}, and the darkest evening of the environment are, in fact, related.",
    "{b} is {a}. {a} is also {b}.",
    "I love {a}. I also love {b}. Are we not all {a}?"
  ];

  const GAMES = ["999: Nine Hours, Nine Persons, Nine Doors", "American McGee's Alice", "Alone in the Dark", "Baten Kaitos: Eternal Wings and the Lost Ocean", "Beneath a Steel Sky", "Blood", "Call of Cthulhu: Dark Corners of the Earth", "Catherine", "Barkley, Shut Up and Jam: Gaiden", "Clock Tower", "Contra: Hard Corps", "Cubivore: Survival of the Fittest", "Dark Messiah of Might & Magic", "The Dark Spire", "Deadly Premonition", "Dungeon Keeper", "Dwarf Fortress", "Eternal Darkness: Sanity's Requiem", "E.Y.E: Divine Cybermancy", "Fallout 2", "Fire Emblem: Seisen no Keifu", "Freelancer", "Full Throttle", "God Hand", "GrimGrimoire", "Gun", "Hearts of Iron III", "Heroes of Might and Magic III", "Homeworld", "I Have No Mouth, and I Must Scream", "Ikaruga", "Jagged Alliance 2", "Killer7", "King's Field", "The Last Express", "The Longest Journey", "LSD: Dream Emulator", "Lufia II: Rise of the Sinistrals", "Metal Slug 3", "Mother 3"];

  // Words he won't repeat back, stored as hashes so this file stays clean
  const NOPE = new Set([77807338,136614455,297198538,310756041,336914794,406599882,457933225,538082108,641486548,733356672,736189892,743196965,826666388,905056310,919192496,958105440,1133379018,1175704678,1313006553,1320466034,1578156065,1584456691,1631846163,1666915128,1697881716,1739324062,1797141065,1912252788,1918037595,1949434834,2023785632,2074352683,2085486229,2113294878,2186151943,2235558830,2285825857,2292530729,2325195939,2360860967,2438087765,2491417249,2500961294,2505785029,2572200797,2649410707,2758825305,2783205530,2784709966,2909975817,2985822365,3052073563,3066390399,3168946342,3173065807,3203111068,3262742255,3362514178,3463179892,3599481821,3656079069,3691556361,3705355496,3791304153,3837821683,3881336588,3890965735,3907107651,3975148020,3983122837,4010308924,4064161250,4090638839,4137990222,4146676842,4183139049,4183830597,4283804763]);

  const pick = a => a[Math.floor(Math.random() * a.length)];

  /* ---------- what he's allowed to repeat ---------- */
  const plain = w => w.toLowerCase().replace(/[013457@$]/g, c => ({ 0: "o", 1: "i", 3: "e", 4: "a", 5: "s", 7: "t", "@": "a", $: "s" }[c])).replace(/[^a-z]/g, "");
  function hash(s) {
    let h = 2166136261;
    for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619) >>> 0;
    return h;
  }
  const bad = w => {
    const p = plain(w), squeezed = p.replace(/(.)\1+/g, "$1");
    return [p, p.replace(/s$/, ""), squeezed, squeezed.replace(/s$/, "")].some(x => NOPE.has(hash(x)));
  };
  const STOP = new Set("this that with have just your what when were they them then than into about would could should there their which some like from does dont will been being very really please hello".split(" "));

  function wordsFrom(msg) {
    const seen = new Set();
    return (msg.match(/[A-Za-z']{4,18}/g) || []).filter(w => {
      const k = w.toLowerCase().replace(/'/g, "");
      if (STOP.has(k) || seen.has(k) || bad(w)) return false;
      seen.add(k);
      return true;
    });
  }

  /* ---------- the sentence generator (Hailo-style Markov chain) ---------- */
  const END = "\u0000";
  const key = w => w.toLowerCase();
  const tokens = s => s.match(/[A-Za-z0-9'\-]+|[.,!?:;]+/g) || [];
  const fwd2 = new Map(), fwd1 = new Map(), back2 = new Map(), back1 = new Map(), seen = [];
  const add = (m, k, v) => { if (!m.has(k)) m.set(k, []); m.get(k).push(v); };

  function learn(line) {
    const t = tokens(line);
    if (t.length < 4) return;
    seen.push(t.map(key).join(" "));
    for (let i = 0; i < t.length; i++) {
      const next = t[i + 1] || END, prev = t[i - 1] || END;
      add(fwd1, key(t[i]), next);
      add(back1, key(t[i]), prev);
      if (i) add(fwd2, key(t[i - 1]) + " " + key(t[i]), next);
      if (t[i + 1]) add(back2, key(t[i]) + " " + key(t[i + 1]), prev);
    }
  }
  LINES.forEach(learn);

  function grow(pivot) {
    const out = [pivot];
    let surprise = 0;
    const step = (pair, single) => {
      const opts = pair && Math.random() > 0.22 ? pair : single;
      if (!opts) return END;
      const v = pick(opts);
      surprise += Math.log2(opts.length / opts.filter(x => x === v).length);
      return v;
    };
    while (out.length < 34) {
      const n = out.length;
      const v = step(n > 1 && fwd2.get(key(out[n - 2]) + " " + key(out[n - 1])), fwd1.get(key(out[n - 1])));
      if (v === END) break;
      out.push(v);
    }
    if (out.length >= 34) return null;
    while (out.length < 34) {
      const v = step(out.length > 1 && back2.get(key(out[0]) + " " + key(out[1])), back1.get(key(out[0])));
      if (v === END) break;
      out.unshift(v);
    }
    return out.length >= 34 ? null : { out, score: surprise / Math.sqrt(out.length) };
  }

  function tidy(t) {
    // no stray capitals in the middle of a sentence
    t = t.map((w, i) => i && !/[.!?]/.test(t[i - 1]) && /^[A-Z][a-z']+$/.test(w) && !/^(I'|Tuesday)/.test(w) ? w.toLowerCase() : w);
    let s = t.join(" ").replace(/ ([.,!?:;]+)/g, "$1").replace(/\bi\b/g, "I");
    s = s.replace(/(^|[.!?] )([a-z])/g, (m, a, b) => a + b.toUpperCase());
    return /[.!?]$/.test(s) ? s : s.replace(/[,:;]$/, "") + ".";
  }

  function invent(msg) {
    const known = wordsFrom(msg).map(key).filter(w => fwd1.has(w));
    const nouns = [...fwd1.keys()].filter(w => w.length > 4);
    const found = [];
    for (let i = 0; i < 260; i++) {
      const g = grow(known.length ? pick(known) : pick(nouns));
      if (!g) continue;
      const k = g.out.map(key), joined = k.join(" ");
      if (k.length < 6 || k.length > 28) continue;
      if (seen.some(s => s.includes(joined))) continue;          // just a copy
      const tri = k.slice(2).map((_, j) => k.slice(j, j + 3).join(" "));
      if (new Set(tri).size < tri.length) continue;              // stuck in a loop
      found.push(g);
    }
    if (!found.length) return null;
    found.sort((a, b) => b.score - a.score);
    return tidy(pick(found.slice(0, 8)).out);
  }

  /* ---------- deciding what to say ---------- */
  const SWAP = { i: "you", me: "you", my: "your", mine: "yours", myself: "yourself", am: "are", "i'm": "you're", you: "I", your: "my", yours: "mine", yourself: "myself", are: "am", "you're": "I'm" };
  const mirror = s => tidy(tokens(s).map(w => SWAP[key(w)] || w));
  const heard = [];
  let last = "";

  const SUPPORT = [
    [/\b(human|person|agent|representative|real)\b/i, ["You are speaking to a human. I checked. Twice.", "A representative will be with you in four to six business lifetimes.", "I asked for a human once. They sent me."]],
    [/\b(password|log ?in|reset)\b/i, ["I have reset your password. I have also reset mine. Neither of us may leave.", "Your new password is the darkest evening of the year. It is case sensitive."]],
    [/\b(order|refund|shipping|package|return)\b/i, ["Your order has shipped from a higher plane. (For a real merch order, ask Streamlabs.)", "I have refunded you spiritually. (For a real merch order, ask Streamlabs.)"]],
    [/\b(live|stream|schedule)\b/i, ["The stream is always on. You are not always in it. (Check the Live page.)"]],
  ];

  // "/iching", "i ching will I be rich", "read my fortune"
  const SERIOUS = /\b(suicid\w*|kill(ing)? my ?self|end(ing)? my life|want to die|self.?harm|hurt(ing)? myself)\b/i;
  const FORTUNE = /^\s*\/?\s*i[\s-]?ching\b[\s:,]*(question\s*:)?\s*/i, ASKS = /\b(i[\s-]?ching|hexagram|(read|tell) (me )?my (fortune|future))\b/i;
  const SERVER = "https://gnr-wall.gnrshow.workers.dev";
  async function fortune(msg) {                                  // null unless this is a request for a reading
    if (SERIOUS.test(msg) || !(FORTUNE.test(msg) || ASKS.test(msg))) return null;
    let q = FORTUNE.test(msg) ? msg.replace(FORTUNE, "").trim().slice(0, 200) : "";
    if (q.split(/\s+/).some(bad)) q = "";
    const { reading } = await import(BASE + "iching.js");
    return reading(q, SERVER);
  }

  function reply(msg) {
    // The one time he drops the bit
    if (SERIOUS.test(msg))
      return "Dropping the bit for a second: I'm only a joke bot, but if you mean that, please talk to a real person now. In the US you can call or text 988 any time. Elsewhere, findahelpline.com lists local lines.";

    const words = wordsFrom(msg);
    const options = [];
    const roll = Math.random();
    const desk = SUPPORT.find(([r]) => r.test(msg));
    if (desk && roll < 0.75) options.push(...desk[1]);
    else if (roll < 0.58) options.push(invent(msg));
    else if (roll < 0.82 && words.length) {
      const [a, b] = words.sort(() => Math.random() - 0.5);
      options.push(b && Math.random() < 0.4
        ? pick(TWO).replace(/\{a\}/g, a).replace(/\{b\}/g, b)
        : pick(ONE).replace(/\{w\}/g, a));
    } else if (roll < 0.9 && heard.length > 2) options.push(mirror(pick(heard.slice(0, -1))));
    let line = pick(options.filter(Boolean).filter(x => x !== last).concat()) || pick(LINES.filter(x => x !== last));
    line = line.charAt(0).toUpperCase() + line.slice(1);

    if (tokens(msg).length >= 4 && msg.length < 200 && !/https?:|www\.|@|\d{5}/.test(msg) && !msg.split(/\s+/).some(bad)) {
      heard.push(msg);
      learn(msg);
    }
    return (last = line);
  }

  /* ---------- the window ---------- */
  const el = (tag, props = {}, ...kids) => {
    const n = Object.assign(document.createElement(tag), props);
    n.append(...kids);
    return n;
  };
  const face = cls => el("img", { src: BASE + "assets/rudi.webp", alt: "", className: cls, width: 64, height: 64 });

  const log = el("div", { className: "rudi-log" });
  log.setAttribute("role", "log");
  log.setAttribute("aria-label", "Chat with Blue Rudi");
  const input = el("input", { type: "text", maxLength: 300, placeholder: "Describe your issue", autocomplete: "off" });
  input.setAttribute("aria-label", "Message Blue Rudi");
  const form = el("form", {}, input, el("button", { type: "submit", textContent: "Send" }));
  const quick = el("div", { className: "rudi-quick" },
    ...["Throw the I Ching", "Where is my order?", "Reset my password", "Talk to a human"].map(t => el("button", { type: "button", textContent: t, onclick: () => send(t) })));
  const close = el("button", { type: "button", className: "rudi-x", textContent: "\u00d7" });
  close.setAttribute("aria-label", "Close chat");
  const call = el("button", { type: "button", className: "rudi-call", textContent: "Call" });
  call.setAttribute("aria-label", "Call Blue Rudi");
  const panel = el("section", { className: "rudi-panel", hidden: true, id: "rudi-panel" },
    el("header", {}, face(""), el("div", {}, el("strong", { textContent: "Blue Rudi" }), el("span", { textContent: "Playing " + pick(GAMES) })), call, close),
    log, quick, form,
    el("p", { className: "rudi-note", textContent: "Not actual support. He's a bot, and nothing you type leaves this page. Type /iching and a question for a fortune." }));
  panel.setAttribute("aria-label", "Blue Rudi chat");
  const launch = el("button", { type: "button", className: "rudi-launch" }, face(""));
  launch.setAttribute("aria-label", "Chat with Blue Rudi");
  launch.setAttribute("aria-controls", "rudi-panel");
  launch.setAttribute("aria-expanded", "false");
  document.body.append(panel, launch);

  function say(text, who) {
    const n = el("p", { className: "rudi-" + who, textContent: text });
    log.append(n);
    log.scrollTop = log.scrollHeight;
    return n;
  }
  function showCard(card) {
    const n = el("div", { className: "rudi-card" }, card);
    log.append(n);
    n.scrollIntoView({ block: "nearest" });
  }
  let waiting = 0;
  async function send(text) {
    text = text.trim();
    if (!text) return;
    quick.hidden = true;
    say(text, "you");
    if (!SERIOUS.test(text) && (FORTUNE.test(text) || ASKS.test(text))) {
      const wait = say("Rudi is throwing the coins", "wait");
      try { const [f] = await Promise.all([fortune(text), new Promise(r => setTimeout(r, 1100))]); wait.remove(); showCard(f.card); }
      catch (e) { console.warn(e); wait.remove(); say("The coins rolled under the fridge and did not come back. Try again.", "him"); }
      return;
    }
    const answer = reply(text);
    const dots = waiting++ ? null : say("Rudi is typing", "wait");
    setTimeout(() => {
      waiting--;
      if (dots) dots.remove();
      say(answer, "him");
    }, 500 + Math.min(1500, answer.length * 14));
  }
  form.addEventListener("submit", e => { e.preventDefault(); send(input.value); input.value = ""; });

  function toggle(open) {
    panel.hidden = !open;
    launch.hidden = open;
    launch.setAttribute("aria-expanded", String(open));
    if (open) {
      if (!log.children.length) say(pick(["Thank you for contacting support. I am aware of the problem. I am the problem.", "Hello. You are number one in the queue. You have always been number one in the queue.", "Welcome back. We have never met."]), "him");
      input.focus();
    } else launch.focus();
  }
  launch.addEventListener("click", () => toggle(true));
  close.addEventListener("click", () => toggle(false));
  panel.addEventListener("keydown", e => { if (e.key === "Escape") toggle(false); });

  /* ---------- calling him: the 3D Rudi, downloaded only when somebody presses Call ---------- */
  let audio, ringing = false;
  function ring() {
    for (const at of [0, 0.5]) for (const f of [440, 480]) {
      const t = audio.currentTime + at, o = audio.createOscillator(), g = audio.createGain();
      o.frequency.value = f; g.gain.setValueAtTime(0.05, t); g.gain.setValueAtTime(0, t + 0.35);
      o.connect(g).connect(audio.destination); o.start(t); o.stop(t + 0.36);
    }
  }
  call.addEventListener("click", async () => {
    if (ringing) return;
    ringing = true; call.textContent = "Ringing"; call.disabled = true;
    try { audio = audio || new (window.AudioContext || window.webkitAudioContext)(); audio.resume(); ring(); } catch { audio = null; }
    try {
      const [line3d] = await Promise.all([import(BASE + "rudi3d/call.js"), new Promise(r => setTimeout(r, 1100))]);
      if (panel.hidden) return;                                  // closed the chat while it rang
      const began = Date.now();
      panel.hidden = true; launch.hidden = true;
      await line3d.answer({
        async fortune(text) {
          const f = await fortune(text);
          if (f) { quick.hidden = true; say(text, "you"); showCard(f.card.cloneNode(true)); }
          return f;
        },
        hear(text) { const a = reply(text); quick.hidden = true; say(text, "you"); say(a, "him"); return a; },
        line() { return (Math.random() < 0.5 && invent("")) || pick(LINES); },
        ended() {
          toggle(true);
          const s = Math.round((Date.now() - began) / 1000);
          say("Call ended. " + Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0"), "wait");
        }
      }, audio);
    } catch (e) {
      console.warn(e);
      if (!panel.hidden || launch.hidden) { toggle(true); say("The call didn't go through. Your browser may not be able to show 3D. I'm still here in the chat.", "him"); }
    } finally { ringing = false; call.textContent = "Call"; call.disabled = false; }
  });

  // A link to gnrshow.com/#rudi opens him straight away
  if (location.hash === "#rudi") toggle(true);
})();
