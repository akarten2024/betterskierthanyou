// Lists the flights on a route and date (optionally one airline) so a visitor can pick one.
// Source: Google Flights, through SerpApi. Set SERPAPI_KEY in Netlify: Site configuration > Environment variables.
// Query: from, to (3-letter airports), d (date), al (optional 2-character airline code).
// Without a key this returns 503 and the site lets people type the times instead.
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
      nos: legs.map((f) => String(f.flight_number || "").replace(/\s+/g, "").toUpperCase()).filter(Boolean),
      dep: dep.tm, arr: arr.tm, nextDay: arr.date !== dep.date,
      stops: legs.length - 1,
      via: legs.slice(0, -1).map((f) => String((f.arrival_airport && f.arrival_airport.id) || "").slice(0, 3)).filter(Boolean),
      mins: Math.round(it.total_duration) || 0,
      price: it.price > 0 ? Math.round(it.price) : null,
    });
  }
  out.sort((a, b) => (a.dep < b.dep ? -1 : a.dep > b.dep ? 1 : 0));
  return out;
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
  const pick = (v) => (no ? v.filter((o) => o.al === al || !al).filter((o) => (o.nos || []).some((n) => n.replace(/^[A-Z0-9]{2}0*/, "") === no)) : v.slice(0, 12));
  const date = String(q.d || "");
  const from = String(q.from || "").toUpperCase(), to = String(q.to || "").toUpperCase();
  if (al && !/^[A-Z0-9]{2}$/.test(al)) return json(400, { error: "bad airline" });
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return json(400, { error: "bad date" });
  if (!/^[A-Z]{3}$/.test(from) || !/^[A-Z]{3}$/.test(to)) return json(400, { error: "need airports" });
  const t = Date.parse(date + "T00:00:00Z");
  if (!(t >= now - 86400000 && t <= now + 330 * 86400000)) return json(400, { error: "date out of range" });

  const ck = al + "|" + date + "|" + from + to;
  const hit = cache.get(ck);
  if (hit && now - hit.t < 3 * 3600000) return json(200, { options: pick(hit.v) }, { "Cache-Control": "public, max-age=1800" });

  try {
    const v = await lookup(date, from, to, al);
    cache.set(ck, { t: now, v }); if (cache.size > 500) cache.clear();
    return json(200, { options: pick(v) }, { "Cache-Control": "public, max-age=1800" });
  } catch (e) {
    return e && e.rate ? json(429, { error: "slow down" }) : json(502, { error: "flight service failed" });
  }
};
