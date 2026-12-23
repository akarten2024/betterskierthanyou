// Lists the flights on a route and date (optionally one airline) so a visitor can pick one.
// Source: Google Flights, through SerpApi. Set SERPAPI_KEY in Netlify: Site configuration > Environment variables.
// Query: from, to (one or more 3-letter airports, joined with "," or "/", so a whole city like ORD,MDW is searched at once),
// d (date), al (optional 2-character airline code), no (optional flight number: find one flight you already booked).
// Each flight it returns says which airports it actually leaves from (fa) and lands at (ta).
// With AERODATABOX_KEY (a RapidAPI key for AeroDataBox) set, a flight number is looked up on its own, whatever airports
// were typed. Without it, the number is searched among the flights on the route.
// Without SERPAPI_KEY this returns 503 and the site lets people type the times instead.
// ?book=1 (with from, to, d, al, no) returns where to buy that exact flight: see below.
const KEYNAMES = ["SERPAPI_KEY", "SERPAPI_API_KEY", "SERP_API_KEY", "SERPAPI"];
const getKey = () => { for (const n of KEYNAMES) { const v = (process.env[n] || "").trim().replace(/^["']|["']$/g, ""); if (v) return v; } return ""; };
const seenNames = () => Object.keys(process.env).filter((k) => /serp|flight|amadeus|api_key/i.test(k)).slice(0, 10);
const KEY = getKey();
const hits = new Map();
const cache = new Map();

const json = (code, obj, extra) => ({
  statusCode: code,
  headers: Object.assign({ "Content-Type": "application/json" }, extra || {}),
  body: JSON.stringify(obj),
});

// "2027-02-10 08:15" -> { date, tm }
function parseLocal(s) {
  const m = String(s || "").match(/(\d{4}-\d{2}-\d{2})[T ](\d{2}):(\d{2})/);
  return m ? { date: m[1], tm: m[2] + ":" + m[3] } : null;
}

async function lookup(date, from, to, al) {
  const u = "https://serpapi.com/search.json?engine=google_flights&type=2&adults=1&hl=en&currency=USD" +
    "&departure_id=" + from + "&arrival_id=" + to + "&outbound_date=" + date + "&api_key=" + encodeURIComponent(KEY);
  const ctl = new AbortController();
  const t = setTimeout(() => ctl.abort(), 20000);
  let r;
  try { r = await fetch(u, { signal: ctl.signal }); } finally { clearTimeout(t); }
  if (r.status === 429) { const e = new Error("rate"); e.rate = true; throw e; }
  if (!r.ok) { console.log("flight lookup: SerpApi status", r.status, (await r.text()).slice(0, 200)); throw new Error("serpapi " + r.status); }
  const j = await r.json();
  if (j.error) { console.log("flight lookup: SerpApi error:", j.error); if (/no results/i.test(j.error)) return []; throw new Error(j.error); }
  const all = (j.best_flights || []).concat(j.other_flights || []);
  const out = [];
  for (const it of all) {
    const legs = it.flights || [];
    if (!legs.length) continue;
    const first = legs[0], last = legs[legs.length - 1];
    const m = String(first.flight_number || "").replace(/\s+/g, "").toUpperCase().match(/^([A-Z0-9]{2})(\d{1,4})$/);
    const dep = parseLocal(first.departure_airport && first.departure_airport.time), arr = parseLocal(last.arrival_airport && last.arrival_airport.time);
    if (!m || !dep || !arr) continue;
    if (al && m[1] !== al) continue;
    out.push({
      al: m[1], no: m[2], name: String(first.airline || "").slice(0, 40),
      fa: String((first.departure_airport && first.departure_airport.id) || "").slice(0, 3),
      ta: String((last.arrival_airport && last.arrival_airport.id) || "").slice(0, 3),
      nos: legs.map((f) => String(f.flight_number || "").replace(/\s+/g, "").toUpperCase()).filter(Boolean),
      dep: dep.tm, arr: arr.tm, nextDay: arr.date !== dep.date,
      stops: legs.length - 1,
      via: legs.slice(0, -1).map((f) => String((f.arrival_airport && f.arrival_airport.id) || "").slice(0, 3)).filter(Boolean),
      mins: Math.round(it.total_duration) || 0,
      price: it.price > 0 ? Math.round(it.price) : null,
      bt: typeof it.booking_token === "string" ? it.booking_token : "",
    });
  }
  out.sort((a, b) => (a.dep < b.dep ? -1 : a.dep > b.dep ? 1 : 0));
  return out;
}

// One flight by its number and date, from AeroDataBox (any airports). Returns [] if it isn't listed, null if unavailable.
const ADB = (process.env.AERODATABOX_KEY || "").trim();
async function byNumber(al, no, date) {
  if (!ADB) return null;
  try {
    const r = await fetch("https://aerodatabox.p.rapidapi.com/flights/number/" + al + no + "/" + date + "?withAircraftImage=false&withLocation=false&dateLocalRole=Departure", {
      headers: { "X-RapidAPI-Key": ADB, "X-RapidAPI-Host": "aerodatabox.p.rapidapi.com" }, signal: AbortSignal.timeout(12000),
    });
    if (r.status === 204 || r.status === 404) return [];
    if (!r.ok) { console.log("flight number: AeroDataBox status", r.status, (await r.text()).slice(0, 200)); return null; }
    const j = await r.json();
    const t = (x) => parseLocal((x && x.scheduledTime && x.scheduledTime.local) || (x && x.scheduledTimeLocal) || "");
    return (Array.isArray(j) ? j : []).map((f) => {
      const d = t(f.departure), a = t(f.arrival);
      if (!d || !a) return null;
      return { al, no, name: String((f.airline && f.airline.name) || "").slice(0, 40), fa: String((f.departure.airport && f.departure.airport.iata) || "").slice(0, 3), ta: String((f.arrival.airport && f.arrival.airport.iata) || "").slice(0, 3), dep: d.tm, arr: a.tm, nextDay: a.date !== d.date, stops: 0, via: [], mins: 0, price: null };
    }).filter(Boolean).filter((f) => f.dep && f.fa);
  } catch (e) { console.log("flight number: AeroDataBox failed", e.message); return null; }
}

exports.handler = async (event) => {
  if (event.httpMethod !== "GET") return json(405, { error: "GET only" });
  if (!KEY) return json(503, { error: "not configured", seen: seenNames() });

  const ip = (event.headers["x-nf-client-connection-ip"] || event.headers["x-forwarded-for"] || "x").split(",")[0].trim();
  const now = Date.now();
  const recent = (hits.get(ip) || []).filter((t) => now - t < 60000);
  if (recent.length >= 10) return json(429, { error: "slow down" });
  recent.push(now); hits.set(ip, recent); if (hits.size > 5000) hits.clear();

  const q = event.queryStringParameters || {};
  const al = String(q.al || "").toUpperCase();
  // ?no=1234 finds one flight you already booked (any leg of the trip), instead of listing flights.
  const no = String(q.no || "").replace(/\D/g, "").replace(/^0+/, "");
  const pick = (v) => (no ? v.filter((o) => o.al === al || !al).filter((o) => (o.nos || []).some((n) => n.replace(/^[A-Z0-9]{2}0*/, "") === no)) : v.slice(0, 30));
  // No match for that number: also send that airline's other flights on the route, so the visitor can pick theirs.
  const strip = (v) => v.map((x) => { const y = Object.assign({}, x); delete y.bt; return y; });
  // at = when Google Flights was really asked (a cached answer keeps its first time), so the site can say "checked 20 min ago"
  const reply = (v, at) => { const st = (l) => l.map((x) => Object.assign({}, x, { at })); const o = st(strip(pick(v))); return no && !o.length ? { options: o, near: st(strip(v.filter((x) => x.al === al).slice(0, 8))), at } : { options: o, at }; };
  const date = String(q.d || "");
  const aps = (v) => [...new Set(String(v || "").toUpperCase().split(/[,\/\s]+/).filter(Boolean))].slice(0, 5);
  const fromL = aps(q.from), toL = aps(q.to), from = fromL.join(","), to = toL.join(",");
  if (al && !/^[A-Z0-9]{2}$/.test(al)) return json(400, { error: "bad airline" });
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return json(400, { error: "bad date" });
  const t = Date.parse(date + "T00:00:00Z");
  if (!(t >= now - 86400000 && t <= now + 330 * 86400000)) return json(400, { error: "date out of range" });
  if (no && al) {
    const f = await byNumber(al, no, date);
    if (f && f.length) return json(200, { options: f, any: true });
  }
  if (!fromL.length || !toL.length || !fromL.concat(toL).every((c) => /^[A-Z]{3}$/.test(c))) return json(400, { error: "need airports" });

  // ?book=1&from&to&d&al&no: where to buy that exact flight. Finds it in the route's flights (searching again if the
  // list is older than 3 hours), then asks Google Flights for its booking options: the airline's own site first, then
  // travel agencies. Each option is a web address plus, for some sellers, form data the browser posts to open the
  // seller's page with the flight already picked.
  if (q.book) {
    if (!al || !no) return json(400, { error: "need flight" });
    const bk = "book|" + date + "|" + from + to + "|" + al + no, bh = cache.get(bk);
    if (bh && now - bh.t < 20 * 60000) return json(200, bh.v);
    try {
      const lk = "|" + date + "|" + from + to;
      let list = (cache.get(lk) && now - cache.get(lk).t < 3 * 3600000) ? cache.get(lk).v : null;
      if (!list) { list = await lookup(date, from, to, ""); cache.set(lk, { t: now, v: list }); }
      const f = list.find((o) => o.al === al && (o.nos || []).some((n) => n.replace(/^[A-Z0-9]{2}0*/, "") === no)) || list.find((o) => o.al === al && o.no === no);
      if (!f) return json(404, { error: "flight not found", msg: "That flight isn't on sale for this date anymore." });
      if (!f.bt) return json(404, { error: "no booking", msg: "Google Flights has no booking link for this flight." });
      const u = "https://serpapi.com/search.json?engine=google_flights&type=2&adults=1&hl=en&currency=USD&departure_id=" + from + "&arrival_id=" + to +
        "&outbound_date=" + date + "&booking_token=" + encodeURIComponent(f.bt) + "&api_key=" + encodeURIComponent(KEY);
      const r = await fetch(u, { signal: AbortSignal.timeout(20000) });
      if (r.status === 429) return json(429, { error: "slow down" });
      const j = await r.json().catch(() => ({}));
      if (!r.ok || j.error) { console.log("flight booking: SerpApi", r.status, String(j.error || "").slice(0, 200)); return json(502, { error: "booking options failed" }); }
      const name = (f.name || "").toLowerCase();
      const opts = (j.booking_options || []).map((b) => b.together || b).map((t) => {
        const br = t.booking_request || {}, url = String(br.url || "");
        if (!/^https:\/\/[^\s"<>]+$/.test(url)) return null;
        const who = String(t.book_with || "").slice(0, 60);
        return { who, price: t.price > 0 ? Math.round(t.price) : null, own: !!t.airline || (!!name && who.toLowerCase().includes(name.split(" ")[0])), url: url.slice(0, 2000), post: String(br.post_data || "").slice(0, 8000) };
      }).filter(Boolean).sort((a, b) => (b.own - a.own) || ((a.price || 1e9) - (b.price || 1e9))).slice(0, 6);
      const v = { flight: { al: f.al, no: f.no, name: f.name, fa: f.fa, ta: f.ta, dep: f.dep, price: f.price }, options: opts };
      cache.set(bk, { t: now, v });
      return json(200, v);
    } catch (e) {
      return e && e.rate ? json(429, { error: "slow down" }) : json(502, { error: "booking options failed" });
    }
  }

  const ck = al + "|" + date + "|" + from + to;
  const hit = cache.get(ck);
  if (hit && now - hit.t < 3 * 3600000) return json(200, reply(hit.v, hit.t), { "Cache-Control": "public, max-age=1800" });

  try {
    const v = await lookup(date, from, to, al);
    cache.set(ck, { t: now, v }); if (cache.size > 500) cache.clear();
    return json(200, reply(v, now), { "Cache-Control": "public, max-age=1800" });
  } catch (e) {
    return e && e.rate ? json(429, { error: "slow down" }) : json(502, { error: "flight service failed" });
  }
};
