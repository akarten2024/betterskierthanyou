// Mountain updates: lifts and trails open, snow report, and "best runs" for about 70 North American and Australian
// resorts. Data comes from the free, public "ski-run-scraper" project on GitHub (jacobschulman/ski-run-scraper),
// which reads the resorts' own reports (Vail Resorts and Ikon Pass resorts) several times a day.
// Query: ?list=1 (every resort, short), ?r=<id> (one resort in full), ?best=1&r=<id> (best runs, picked by
// Gemini from that resort's real trail list; needs GEMINI_API_KEY, otherwise returns an empty list).
const SRC = "https://raw.githubusercontent.com/jacobschulman/ski-run-scraper/main/data/";
const GEMINI_MODEL = process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";
const cache = new Map();
const hits = new Map();
const best = new Map();

const json = (code, obj, maxAge) => ({
  statusCode: code,
  headers: Object.assign({ "Content-Type": "application/json" }, maxAge ? { "Cache-Control": "public, max-age=" + maxAge } : {}),
  body: JSON.stringify(obj),
});

async function get(path, ttlMin) {
  const hit = cache.get(path), now = Date.now();
  if (hit && now - hit.t < ttlMin * 60000) return hit.v;
  const r = await fetch(SRC + path, { signal: AbortSignal.timeout(12000) });
  if (r.status === 404) return null;
  if (!r.ok) { if (hit) return hit.v; throw new Error("source " + r.status); }
  const v = await r.json();
  cache.set(path, { t: now, v }); if (cache.size > 300) cache.clear();
  return v;
}

const st = (s) => { s = String(s || "").toLowerCase(); return /open/.test(s) ? "open" : /hold/.test(s) ? "hold" : /sched|expected|soon/.test(s) ? "soon" : "closed"; };
// Resorts describe difficulty in their own words ("Easiest", "Novice", "Difficult", "Very Difficult", "Expert"...).
// The same word can mean different colors at different resorts, so the whole list of words a resort uses (V) is
// read first. Checked Dec 22, 2026 against every resort's words: e.g. Tremblant (Easy, Difficult, Very Difficult,
// Extreme) = green/blue/black/double, Crystal (Easy, Intermediate, Difficult, Very Difficult) = green/blue/black/double,
// A-Basin (Easy, Intermediate, Very Difficult, Expert) = green/blue/black/double.
const dnorm = (d) => String(d || "").toLowerCase().replace(/^difficulty/, "").replace(/[^a-z]+/g, " ").trim();
function diffOf(d, V) {
  d = dnorm(d);
  const has = (re) => V.some((w) => re.test(w));
  if (/park|freestyle|half ?pipe|fun zone|adventure/.test(d)) return "park";
  if (/double ?blue/.test(d)) return "blue";
  // Telluride's words are green, blue, extreme and double black, with no plain "black": there "extreme" is the black
  if (/extreme/.test(d) && !/double/.test(d) && has(/double/) && !has(/^black( diamond)?$/)) return "black";
  if (/double|extreme|high exposure/.test(d)) return "double";
  if (/black/.test(d)) return "black";
  if (/expert/.test(d)) return has(/extreme/) ? "black" : "double";
  if (/very difficult/.test(d)) return has(/expert|extreme/) ? "black" : has(/intermediate/) ? "double" : "black";
  if (/advanced intermediate/.test(d)) return "blue";
  if (/advanced novice/.test(d)) return "green";
  if (/advanced|moderately difficult/.test(d)) return "black";
  if (/slightly difficult/.test(d)) return "blue";
  if (/difficult/.test(d)) return has(/intermediate/) ? "black" : "blue";
  if (/blue|intermediate/.test(d)) return "blue";
  if (/green|beginner|eas(y|iest)|novice/.test(d)) return "green";
  return "other";
}
// cross-country, snowshoe and uphill routes aren't ski runs: leave them out of the trail list and counts
const notRun = (...a) => a.some((x) => /uphill|snow ?shoe|nordic|cross ?country/i.test(String(x || "")));
const cut = (s, n) => String(s || "").slice(0, n);

function snowOf(e) {
  const d = (e && e.data) || {}, f = d.snowfall || {}, b = d.baseDepth || {};
  const n = (v) => (typeof v === "number" && isFinite(v) ? Math.round(v * 10) / 10 : null);
  return { date: (e && e.date) || "", updated: cut(d.lastUpdated || d.sourceLastUpdated, 60), cond: cut(d.conditions, 60),
    ov: n(f.overnight_inches), s24: n(f["24hour_inches"]), s48: n(f["48hour_inches"]), s7: n(f["7day_inches"]), season: n(f.season_total_inches), base: n(b.inches) };
}

async function bestRuns(id, name, trails) {
  const key = id + "|" + new Date().toISOString().slice(0, 7);
  if (best.has(key)) return best.get(key);
  if (!process.env.GEMINI_API_KEY || !trails.length) return [];
  const list = [...new Map(trails.filter((t) => t.d !== "other").map((t) => [t.n, t])).values()].slice(0, 400);
  const prompt = "You are a ski guide. Here are the trails at " + name + " with their difficulty:\n" +
    list.map((t) => t.n + " (" + t.d + ")").join("\n") +
    "\n\nPick the runs skiers most often name as the best at " + name + ": up to 2 green, 2 blue, 2 black and 1 double black, only runs you are confident are well known there. " +
    "Use names exactly as written in the list. For each, give a reason in under 12 words, plain text, no hype. Return JSON {\"runs\":[{\"name\":\"\",\"why\":\"\"}]}.";
  try {
    const r = await fetch("https://generativelanguage.googleapis.com/v1beta/models/" + encodeURIComponent(GEMINI_MODEL) + ":generateContent", {
      method: "POST", headers: { "content-type": "application/json", "x-goog-api-key": process.env.GEMINI_API_KEY },
      body: JSON.stringify({ contents: [{ role: "user", parts: [{ text: prompt }] }], generationConfig: { maxOutputTokens: 1500, responseMimeType: "application/json" } }),
      signal: AbortSignal.timeout(15000),
    });
    if (!r.ok) { console.log("conditions best runs: Gemini", r.status, (await r.text()).slice(0, 200)); return []; }
    const j = await r.json();
    const raw = ((((j.candidates || [])[0] || {}).content || {}).parts || []).filter((p) => !p.thought).map((p) => p.text || "").join("").replace(/^```(?:json)?\s*|\s*```$/g, "");
    const by = new Map(list.map((t) => [t.n.toLowerCase(), t]));
    const out = ((JSON.parse(raw) || {}).runs || []).map((x) => { const t = by.get(String(x.name || "").toLowerCase().trim()); return t ? { n: t.n, d: t.d, why: cut(x.why, 120) } : null; }).filter(Boolean).slice(0, 7);
    if (out.length) { best.set(key, out); if (best.size > 200) best.clear(); }
    return out;
  } catch (e) { console.log("conditions best runs failed:", e.message); return []; }
}

exports.handler = async (event) => {
  if (event.httpMethod !== "GET") return json(405, { error: "GET only" });
  const ip = (event.headers["x-nf-client-connection-ip"] || event.headers["x-forwarded-for"] || "x").split(",")[0].trim();
  const now = Date.now(), recent = (hits.get(ip) || []).filter((t) => now - t < 60000);
  if (recent.length >= 40) return json(429, { error: "slow down" });
  recent.push(now); hits.set(ip, recent); if (hits.size > 5000) hits.clear();

  const q = event.queryStringParameters || {};
  try {
    const [lifts, snow] = await Promise.all([get("latest-lifts.json", 5), get("latest-snow.json", 15)]);
    if (q.list) {
      const ids = [...new Set(Object.keys(lifts || {}).concat(Object.keys(snow || {})))];
      const out = ids.map((id) => {
        const L = (lifts || {})[id], s = snowOf((snow || {})[id]), ls = (L && L.lifts) || [];
        return { id, name: cut((L && L.name) || ((snow || {})[id] || {}).name || id, 60), ld: (L && L.date) || "", lo: ls.filter((x) => st(x.status) === "open").length, lt: ls.length, sd: s.date, s24: s.s24, s7: s.s7, base: s.base };
      });
      return json(200, { resorts: out }, 300);
    }
    const id = String(q.r || "");
    if (!/^[a-z]{2,30}$/.test(id)) return json(400, { error: "bad resort" });
    const idx = await get(id + "/terrain/index.json", 30);
    const day = idx && Array.isArray(idx.files) && idx.files[0] ? String(idx.files[0]).replace(/\.json$/, "") : "";
    const T = day ? await get(id + "/terrain/" + day + ".json", 15) : null;
    const L = (lifts || {})[id];
    if (!T && !L && !(snow || {})[id]) return json(404, { error: "unknown resort" });
    const name = cut((idx && idx.resortName) || (L && L.name) || ((snow || {})[id] || {}).name || id, 60);
    const useLive = L && Array.isArray(L.lifts) && L.lifts.length && (!day || String(L.date) >= day);
    const liftList = (useLive ? L.lifts.map((x) => ({ n: x.name, s: x.status, a: x.mountain, o: x.openTime, c: x.closeTime, w: x.waitMinutes }))
      : ((T && T.Lifts) || []).map((x) => ({ n: x.Name, s: x.Status, a: x.Mountain, o: x.OpenTime, c: x.CloseTime, w: x.WaitTimeInMinutes })))
      .map((x) => ({ n: cut(x.n, 60), s: st(x.s), a: cut(x.a, 40), tm: x.o && x.c ? cut(x.o, 10) + "–" + cut(x.c, 10) : "", w: typeof x.w === "number" ? x.w : null })).filter((x) => x.n);
    const areas = ((T && T.GroomingAreas) || []).filter((g) => !/summer/i.test(g.Name || ""));
    const V = [...new Set(areas.flatMap((g) => (g.Trails || []).map((t) => dnorm(t.Difficulty))))];
    // a run reached from two lifts is listed under both: keep it once (open if either says open)
    const byName = new Map(), trails = [];
    areas.forEach((g) => {
      (g.Trails || []).forEach((t) => { if (!t.Name || notRun(g.Name, t.Difficulty, t.Name)) return;
        const k = String(t.Name).trim().toLowerCase(), had = byName.get(k);
        if (had) { if (t.IsOpen) had.o = true; if (t.IsGroomed) had.g = true; return; }
        const x = { n: cut(t.Name, 60), d: diffOf(t.Difficulty, V), o: !!t.IsOpen, g: !!t.IsGroomed, a: cut(g.Name, 40) };
        byName.set(k, x); trails.push(x); });
    });
    if (q.best) { const runs = await bestRuns(id, name, trails); return json(200, { runs }, runs.length ? 3600 : 0); }
    return json(200, { id, name, day, liftsDate: useLive ? L.date : day, lifts: liftList, trails, snow: snowOf((snow || {})[id]) }, 300);
  } catch (e) {
    console.log("conditions failed:", e.message);
    return json(502, { error: "conditions source failed" });
  }
};
