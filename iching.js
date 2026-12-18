// Blue Rudi's I Ching. Same coins, hexagrams and readings as /iching in Discord (cogs/iching.py).
// Loaded only when somebody asks for a reading.

// Trigrams are bottom to top, 1 = solid line
const TRIGRAMS = { "111": 0, "100": 1, "010": 2, "001": 3, "000": 4, "011": 5, "101": 6, "110": 7 };
const KING_WEN = [                                       // [top trigram][bottom trigram]
  [1, 25, 6, 33, 12, 44, 13, 10], [34, 51, 40, 62, 16, 32, 55, 54], [5, 3, 29, 39, 8, 48, 63, 60], [26, 27, 4, 52, 23, 18, 22, 41],
  [11, 24, 7, 15, 2, 46, 36, 19], [9, 42, 59, 53, 20, 57, 37, 61], [14, 21, 64, 56, 35, 50, 30, 38], [43, 17, 47, 31, 45, 28, 49, 58]
];
const PLACES = ["the beginning: the first step, something still hidden", "your inner position: your own stance and support", "the threshold: a risky in-between moment", "the outer threshold: dealing with those above you", "the ruling place: leadership and the heart of the matter", "the very top: the end of a cycle, or going too far"];
const INTROS = ["Blue Rudi shakes three coins in a cup that is definitely not a cup.", "Blue Rudi consults the ancient text. It is upside down.", "Blue Rudi throws the coins. One rolls under the fridge. It still counts.", "Blue Rudi has seen your future and it is a hexagram.", "The coins have spoken. Blue Rudi translates, loosely.", "Blue Rudi burns incense that smells suspiciously like Mountain Dew."];
// Chinese name, how to say it, English name, reading
const HEXAGRAMS = [
  ["乾", "Qián", "The Creative", "Raw initiative. Strength is on your side — act, but keep it steady instead of burning hot."],
  ["坤", "Kūn", "The Receptive", "Follow rather than lead. Support, patience and openness get further than force right now."],
  ["屯", "Zhūn", "Difficulty at the Beginning", "Things are messy because they're new. Push through the chaos and get help instead of going solo."],
  ["蒙", "Méng", "Youthful Folly", "You don't know what you don't know. Ask once, listen properly, don't keep asking the same thing."],
  ["需", "Xū", "Waiting", "The thing is coming, just not yet. Eat, rest, and don't force the timing."],
  ["訟", "Sòng", "Conflict", "You might be right, but winning this fight costs more than it pays. Settle halfway."],
  ["師", "Shī", "The Army", "Organize. A group with discipline and a clear leader beats a crowd of good intentions."],
  ["比", "Bǐ", "Holding Together", "Find your people and commit. Waiting too long to join means joining too late."],
  ["小畜", "Xiǎo Chù", "Small Taming", "Clouds but no rain yet. Small, gentle influence works; big moves don't."],
  ["履", "Lǚ", "Treading", "You're stepping on the tiger's tail. Good manners and a light foot keep you unbitten."],
  ["泰", "Tài", "Peace", "Heaven and earth line up. A good stretch — use it to build, not to coast."],
  ["否", "Pǐ", "Standstill", "Nothing connects and the wrong people have the mic. Keep your integrity and wait it out."],
  ["同人", "Tóng Rén", "Fellowship", "Shared purpose out in the open. Ally on common ground, not backroom favors."],
  ["大有", "Dà Yǒu", "Great Possession", "Plenty is flowing your way. Stay modest with it and it stays."],
  ["謙", "Qiān", "Modesty", "The mountain hidden under the earth. Quiet competence beats flexing."],
  ["豫", "Yù", "Enthusiasm", "Hype is a tool. Use the momentum to move people, but don't get drunk on it."],
  ["隨", "Suí", "Following", "Adapt to the moment. Lead by following what's actually happening."],
  ["蠱", "Gǔ", "Work on the Decayed", "Something rotted through neglect. Fix the root cause, not the smell."],
  ["臨", "Lín", "Approach", "Good things are approaching. Act while the window is open — it won't stay open."],
  ["觀", "Guān", "Contemplation", "Step back and look before you act. People are watching how you carry yourself."],
  ["噬嗑", "Shì Kè", "Biting Through", "Something is blocking the way. Bite through it decisively — clear the obstacle."],
  ["賁", "Bì", "Grace", "Presentation matters, but it's the frosting, not the cake. Good for small things."],
  ["剝", "Bō", "Splitting Apart", "The structure is crumbling from below. Don't make moves — let it fall and hold still."],
  ["復", "Fù", "Return", "The turning point. Light comes back on its own schedule; start fresh, start small."],
  ["無妄", "Wú Wàng", "Innocence", "Act from sincerity, not scheming. Ulterior motives backfire here."],
  ["大畜", "Dà Chù", "Great Taming", "Store up energy and knowledge. Restraint now becomes big power later."],
  ["頤", "Yí", "Nourishment", "Watch what you feed yourself — food, media, company. You are what you take in."],
  ["大過", "Dà Guò", "Great Exceeding", "The beam is sagging under too much weight. Something has to give — move carefully."],
  ["坎", "Kǎn", "The Abysmal", "Danger repeated. Like water, keep flowing and stay true; don't freeze up."],
  ["離", "Lí", "The Clinging", "Fire needs something to burn on. Know what you depend on and tend it."],
  ["咸", "Xián", "Influence", "Mutual attraction. Be open and receptive and things come to you."],
  ["恆", "Héng", "Duration", "Consistency wins. Stay the course; the commitment is the point."],
  ["遯", "Dùn", "Retreat", "Strategic withdrawal isn't losing. Step back while you still choose to."],
  ["大壯", "Dà Zhuàng", "Great Power", "You've got real strength right now. Power plus restraint is what makes it great."],
  ["晉", "Jìn", "Progress", "Rising like the sun. Recognition comes easily — shine, but share the light."],
  ["明夷", "Míng Yí", "Darkening of the Light", "Bad times for the honest. Hide your light, keep it burning inside."],
  ["家人", "Jiā Rén", "The Family", "Get your own house in order. Clear roles at home make everything else work."],
  ["睽", "Kuí", "Opposition", "People pulling in different directions. Big plans fail; small things still work."],
  ["蹇", "Jiǎn", "Obstruction", "The road is blocked. Turn inward, find allies, look for another way around."],
  ["解", "Xiè", "Deliverance", "The tension breaks. Forgive, clean up quickly, and move on."],
  ["損", "Sǔn", "Decrease", "Less is more. Cut back now and it pays out later."],
  ["益", "Yì", "Increase", "Gains flow in. Good time for big undertakings — share the wealth."],
  ["夬", "Guài", "Breakthrough", "Call it out in the open. Be resolute, but don't go in swinging."],
  ["姤", "Gòu", "Coming to Meet", "Something tempting shows up unannounced. Be careful what you let in."],
  ["萃", "Cuì", "Gathering Together", "People are converging. Good time for a gathering — have a center to rally around."],
  ["升", "Shēng", "Pushing Upward", "Steady growth like a sapling. Effort and patience carry you up."],
  ["困", "Kùn", "Oppression", "Exhausted and boxed in. Words won't help — stay true and endure."],
  ["井", "Jǐng", "The Well", "The source is fine; the rope might be frayed. Go deep and maintain your tools."],
  ["革", "Gé", "Revolution", "Time for real change. Do it when the moment is ripe and people are with you."],
  ["鼎", "Dǐng", "The Cauldron", "Transformation through culture and craft. Something good is cooking."],
  ["震", "Zhèn", "The Arousing", "Thunder. A shock arrives — laugh after the scare and stay composed."],
  ["艮", "Gèn", "Keeping Still", "Stop. Quiet the mind. Act only when it's truly time to act."],
  ["漸", "Jiàn", "Development", "Slow and step by step, like a tree on a mountain. No shortcuts."],
  ["歸妹", "Guī Mèi", "The Marrying Maiden", "You're not in the driver's seat here. Know your place and act with tact."],
  ["豐", "Fēng", "Abundance", "Peak moment, like the noon sun. Enjoy it fully — it won't stay noon."],
  ["旅", "Lǚ", "The Wanderer", "You're a stranger here. Be polite, travel light, don't put down roots yet."],
  ["巽", "Xùn", "The Gentle", "Wind wears down mountains. Steady, gentle persistence gets in everywhere."],
  ["兌", "Duì", "The Joyous", "Joy shared is joy doubled. Good talk with friends lifts everything."],
  ["渙", "Huàn", "Dispersion", "Things are scattering. Melt the rigid stuff and reunite around something bigger."],
  ["節", "Jié", "Limitation", "Set limits, but not ones so harsh nobody can live with them."],
  ["中孚", "Zhōng Fú", "Inner Truth", "Sincerity reaches even the stubborn ones. Understand them before you persuade them."],
  ["小過", "Xiǎo Guò", "Small Exceeding", "Do the small things a bit extra; don't attempt the big leap right now."],
  ["既濟", "Jì Jì", "After Completion", "Done and balanced. Watch out — order slides into disorder when you relax."],
  ["未濟", "Wèi Jì", "Before Completion", "Almost there. Like the young fox crossing ice — don't wet your tail at the end."]
];

export const numberOf = bits => KING_WEN[TRIGRAMS[bits.slice(3).join("")]][TRIGRAMS[bits.slice(0, 3).join("")]];

// Three coins, six times, bottom line first: heads 3, tails 2
export async function throwCoins(question, server) {
  const mine = crypto.getRandomValues(new Uint8Array(32)), sources = ["your browser"];
  let dot = "";
  try {
    const r = await (await fetch(server + "/dot", { signal: AbortSignal.timeout(2500) })).json();
    if (r.seed) { dot = r.seed; sources.push(...r.sources); }
  } catch {}
  const mix = new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode([...mine].join() + "|" + dot + "|" + question)));
  return { sources, lines: Array.from({ length: 6 }, (_, i) => [0, 1, 2].reduce((s, c) => s + 2 + (mix[i * 3 + c] & 1), 0)) };
}

const el = (tag, props = {}, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids); return n; };

function draw(bits, changing, label) {
  let s = "";
  for (let i = 0; i < 6; i++) {
    const y = 8 + (5 - i) * 17, c = changing.includes(i) ? "#ff6a55" : "#e8c46e";
    s += `<g fill="${c}" style="animation-delay:${i * 130}ms">` + (bits[i] ? `<rect x="4" y="${y}" width="92" height="10"/>` : `<rect x="4" y="${y}" width="39" height="10"/><rect x="57" y="${y}" width="39" height="10"/>`);
    if (changing.includes(i)) s += bits[i] ? `<circle cx="108" cy="${y + 5}" r="4" fill="none" stroke="${c}" stroke-width="2"/>` : `<path d="M104 ${y + 1}l8 8m0-8l-8 8" stroke="${c}" stroke-width="2"/>`;
    s += "</g>";
  }
  return `<svg viewBox="0 0 116 112" role="img" aria-label="${label}">${s}</svg>`;
}
function column(bits, changing) {
  const n = numberOf(bits), [han, say, name] = HEXAGRAMS[n - 1], c = el("div");
  c.innerHTML = draw(bits, changing, `Hexagram ${n}, ${name}`);
  c.append(el("b", { textContent: han, lang: "zh-Hant" }), el("strong", { textContent: `${n}. ${name}` }), el("i", { textContent: say }));
  return c;
}

// The picture card, and the same reading as words for Rudi to say
export async function reading(question, server) {
  const { lines, sources } = await throwCoins(question, server);
  return show(lines, question, sources);
}
export function show(lines, question, sources) {
  const bits = lines.map(v => v === 7 || v === 9 ? 1 : 0), changing = lines.flatMap((v, i) => v === 6 || v === 9 ? [i] : []);
  const n = numberOf(bits), [, , name, text] = HEXAGRAMS[n - 1];
  const card = el("div", { className: "iching" }), pair = el("div", { className: "iching-pair" }, column(bits, changing));
  if (question) card.append(el("p", { className: "iching-q", textContent: question }));
  card.append(pair, el("p", { textContent: text }));
  let say = `${name}. ${text}`;
  if (changing.length) {
    const after = bits.map((b, i) => changing.includes(i) ? 1 - b : b), m = numberOf(after), [, , name2, text2] = HEXAGRAMS[m - 1];
    pair.append(el("span", { className: "iching-to", textContent: "becomes" }), column(after, []));
    card.append(el("ul", {}, ...changing.map(i => el("li", {}, el("strong", { textContent: `Line ${i + 1} is changing. ` }), `It is ${PLACES[i]}.`))),
      el("p", {}, el("strong", { textContent: `Becoming ${name2}. ` }), text2));
    say += ` It is becoming ${name2}. ${text2}`;
  } else {
    card.append(el("p", { textContent: "No lines are changing. The situation is stable, so the reading stands as it is." }));
    say += " No lines are changing.";
  }
  card.append(el("p", { className: "iching-foot", textContent: `${INTROS[Math.floor(Math.random() * INTROS.length)]} Coins: ${sources.join(", ")}.` }));
  return { card, say };
}
