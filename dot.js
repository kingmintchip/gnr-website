// The GCP dot on the front page. The whiteboard server takes the readings, so everybody sees the same dot.
(() => {
  const SERVER = "https://gnr-wall.gnrshow.workers.dev", $ = id => document.getElementById(id), box = $("gcp");
  if (!box) return;
  // Colors and cutoffs match dot.js in the GCP-Dot-replacement repo
  const STOPS = [[0, 224, 71, 62], [0.05, 240, 138, 36], [0.1, 240, 196, 25], [0.4, 150, 190, 60], [0.65, 76, 175, 80], [0.9, 70, 190, 160], [0.95, 79, 209, 217], [1, 59, 125, 221]];
  const color = p => { const i = Math.max(1, STOPS.findIndex(s => p <= s[0])), a = STOPS[i - 1], b = STOPS[i], t = (p - a[0]) / (b[0] - a[0]); return `rgb(${[1, 2, 3].map(k => Math.round(a[k] + (b[k] - a[k]) * t)).join()})`; };
  const MOODS = [[0.95, "blue", "Deeply coherent. A rare, strong signal."], [0.9, "cyan", "Slightly coherent."], [0.4, "green", "Normal. Everything is random, as expected."], [0.1, "yellow", "Slightly elevated."], [0.05, "orange", "Strongly elevated."], [-1, "red", "Broadly coherent. Something is being shared."]];
  async function look() {
    if (document.hidden) return;
    try {
      const r = await (await fetch(SERVER + "/dot", { signal: AbortSignal.timeout(20000) })).json();
      if (typeof r.p !== "number") throw new Error(r.error || "no reading");
      const [, name, mood] = MOODS.find(m => r.p > m[0]);
      box.classList.remove("off");
      box.querySelector(".orb").style.setProperty("--c", color(r.p));
      $("gcp-color").textContent = "The dot is " + name; $("gcp-mood").textContent = mood;
    } catch {
      box.classList.add("off"); box.querySelector(".orb").style.removeProperty("--c");
      $("gcp-color").textContent = "The dot is asleep"; $("gcp-mood").textContent = "Its random number sources aren't answering right now.";
    }
  }
  look(); setInterval(look, 90000);
  document.addEventListener("visibilitychange", look);
})();
