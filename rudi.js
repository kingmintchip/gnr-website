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
  const NOPE = new Set([7580813,32897899,35318560,38983747,64342441,73141464,77487840,89554857,89919007,109966317,113649113,114200763,114692382,114822536,121333790,125009203,150260093,152415818,157196113,167302499,175044746,184757126,213589338,217670931,247695169,290736734,295430202,300540605,301244160,313776772,317151256,330554391,330902801,337503032,346401601,351910851,364202888,373464530,393166393,393612970,453580769,482292978,485201008,485696786,491706120,520191850,529241199,532944695,542859238,547168201,565441057,589496823,591017335,593946359,596392491,604076770,608640602,609511495,640947330,641486548,680469449,711870413,740225889,751669745,758687567,774122627,795061552,817261406,819805123,824026204,830832847,834093968,846393306,850028349,852625120,863328116,867281992,890034688,905967144,919147216,931162246,935312327,935924835,954266689,969082817,969146452,984914753,999235177,1006861250,1011683594,1025036529,1035391414,1037899548,1056760268,1087657408,1098710137,1105656638,1127184744,1128815096,1142064319,1150618299,1152245980,1179681268,1190291934,1253477162,1255433598,1276312446,1287093275,1289262256,1344369422,1349486721,1361065615,1362321360,1376645665,1397479969,1408611530,1409123079,1409590675,1413265504,1413508029,1413536787,1416490002,1418208120,1422300607,1424875865,1442775001,1445824299,1456765026,1460770119,1468312105,1471684052,1486599745,1501505107,1528763528,1534202437,1545226908,1545815288,1555842200,1559486820,1583139347,1594277761,1599468679,1624600460,1627429888,1632121941,1674552575,1696225479,1698156692,1704970874,1719352199,1725212540,1745175240,1747186028,1753539211,1758049148,1762872168,1768112709,1779229812,1795968138,1808369331,1810247999,1816359909,1825429240,1825958011,1826768782,1837898552,1849245250,1853815216,1864502643,1866987901,1867149477,1868516466,1881600894,1891424249,1892450232,1914922906,1931933751,1932421292,1937589700,1943413478,1943570852,1977718221,1984234515,1998632844,2002473872,2008021069,2023984471,2024373944,2027408662,2030816156,2036292656,2036603090,2037258504,2041675658,2042577915,2044040935,2054024021,2054155110,2061154385,2079494848,2083256722,2090526271,2092346416,2101077666,2108761896,2113294878,2123257306,2128345842,2134639073,2139746250,2150367198,2170560880,2185256537,2194447374,2211421537,2216059734,2233071915,2241254887,2242889866,2255486538,2261164244,2267219195,2269889212,2275427973,2281838293,2283036957,2298524107,2300720737,2302528950,2305450145,2307522440,2308194033,2313040923,2339140859,2341128772,2346684764,2348279125,2350429947,2351100322,2354728456,2380100407,2381491990,2390164781,2393155737,2398628890,2400272012,2423543553,2427413800,2444789715,2445221240,2447652168,2450813147,2453022588,2454085049,2460286864,2473131433,2486513801,2491417249,2500877701,2503164968,2505785029,2523928442,2525292241,2538736061,2553383684,2559999058,2562532229,2563964358,2568630607,2570408672,2576024447,2579683834,2581061762,2597914442,2617709059,2618165901,2628682358,2635290350,2654176917,2655756490,2659814920,2661356320,2706139031,2719203655,2727775248,2730714246,2731172062,2738688164,2744552867,2758825305,2761596009,2771241887,2772507952,2773387833,2784196747,2785552513,2786418730,2788544846,2794138014,2798283979,2799718818,2816072225,2824268595,2833068755,2835469528,2836528793,2838031039,2842326142,2873231291,2883586148,2883985955,2885938328,2905596515,2916843581,2923741088,2929051113,2953854118,2955595585,2985822365,3002887057,3003740871,3006128553,3018750240,3027855589,3051101343,3051415100,3057891209,3058114328,3061379442,3064313366,3068093909,3070944574,3071244822,3073078556,3093067160,3094226063,3104482549,3114006918,3120995229,3125845923,3130294067,3134952628,3145298922,3152482286,3160550147,3163871004,3166622297,3168946342,3171855420,3175257176,3184630747,3184963045,3190901297,3206243280,3208661965,3229155632,3229227793,3253796201,3262742255,3271823565,3275716444,3281693121,3302188873,3302977673,3368596176,3370675128,3375405215,3378828197,3403705867,3410617780,3413497597,3413709441,3421350764,3433313295,3449992075,3464348595,3478407156,3489104199,3491857013,3506129747,3510611045,3511348511,3513209036,3517900517,3525777895,3526168838,3531034632,3538386616,3542999934,3547040657,3555760102,3560639797,3561168442,3562955724,3569315437,3585351826,3587743858,3591643135,3594114860,3610473989,3612206824,3612579652,3622818021,3626884894,3630391080,3632237881,3637210199,3646700319,3656079069,3681829675,3694539823,3712382906,3721343080,3735706770,3738558076,3739672974,3740261354,3746916442,3748095702,3756230024,3771563738,3783581123,3783808665,3789793402,3799368007,3799798933,3829001526,3844993941,3862217525,3866578250,3870709193,3879610370,3891563512,3907494234,3915142223,3926873445,3927991961,3931047319,3938945542,3975148020,3975193090,3981844376,3982252699,3988373894,4010422394,4028594583,4035825995,4047694957,4050434517,4055180594,4055626962,4063564267,4064161250,4066699034,4067649202,4074446422,4078437508,4086158852,4099505824,4101104527,4109645793,4122340609,4125680237,4137264103,4137990222,4156336735,4156838336,4170531636,4174281393,4179565824,4202482674,4212149374,4215813537,4227151565,4227726646,4236827229,4238103656,4249104160,4250018886,4250961641,4255120154,4270521034,4270938309,4279293798]);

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

  function reply(msg) {
    // The one time he drops the bit
    if (/\b(suicid\w*|kill(ing)? my ?self|end(ing)? my life|want to die|self.?harm|hurt(ing)? myself)\b/i.test(msg))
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
    ...["Where is my order?", "Reset my password", "Talk to a human"].map(t => el("button", { type: "button", textContent: t, onclick: () => send(t) })));
  const close = el("button", { type: "button", className: "rudi-x", textContent: "\u00d7" });
  close.setAttribute("aria-label", "Close chat");
  const panel = el("section", { className: "rudi-panel", hidden: true, id: "rudi-panel" },
    el("header", {}, face(""), el("div", {}, el("strong", { textContent: "Blue Rudi" }), el("span", { textContent: "Playing " + pick(GAMES) })), close),
    log, quick, form,
    el("p", { className: "rudi-note", textContent: "Not actual support. He's a bot, and nothing you type leaves this page." }));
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
  let waiting = 0;
  function send(text) {
    text = text.trim();
    if (!text) return;
    quick.hidden = true;
    say(text, "you");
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

  // A link to gnrshow.com/#rudi opens him straight away
  if (location.hash === "#rudi") toggle(true);
})();
