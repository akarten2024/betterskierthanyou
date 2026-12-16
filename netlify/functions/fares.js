// Live round-trip flight prices from more than one source, combined into one list.
// Each source switches on when its key exists in Netlify (Site configuration > Environment variables):
//   SERPAPI_KEY                          Google Flights prices through SerpApi (serpapi.com)
//   AMADEUS_CLIENT_ID, AMADEUS_CLIENT_SECRET   Amadeus flight offers (developers.amadeus.com)
//   AMADEUS_HOST                         optional. Default https://test.api.amadeus.com (test data). Use https://api.amadeus.com for real fares.
// With no keys this returns 503 and the site shows its distance-based estimate and the booking links.
// To add another source, write a function that returns [{ source, price, airline, stops }] and add it to SOURCES.
const KEYNAMES = ["SERPAPI_KEY", "SERPAPI_API_KEY", "SERP_API_KEY", "SERPAPI"];
const getKey = () => { for (const n of KEYNAMES) { const v = (process.env[n] || "").trim().replace(/^["']|["']$/g, ""); if (v) return v; } return ""; };
const seenNames = () => Object.keys(process.env).filter((k) => /serp|flight|amadeus|api_key/i.test(k)).slice(0, 10);
const hits = new Map();
const cache = new Map();

const json = (code, obj, extra) => ({
  statusCode: code,
  headers: Object.assign({ "Content-Type": "application/json" }, extra || {}),
  body: JSON.stringify(obj),
});

async function timed(url, opts) {
  const ctl = new AbortController();
  const t = setTimeout(() => ctl.abort(), 12000);
  try { return await fetch(url, Object.assign({ signal: ctl.signal }, opts || {})); } finally { clearTimeout(t); }
}

// Prices are always asked for ONE adult, in US dollars, so the site can multiply by the group size.
async function serpapi(q) {
  const u = "https://serpapi.com/search.json?engine=google_flights&type=1&adults=1&currency=USD&hl=en" +
    "&departure_id=" + q.from + "&arrival_id=" + q.to + "&outbound_date=" + q.d + "&return_date=" + q.r +
    "&api_key=" + encodeURIComponent(getKey());
  const r = await timed(u);
  if (!r.ok) throw new Error("serpapi " + r.status);
  const j = await r.json();
  const list = (j.best_flights || []).concat(j.other_flights || []);
  return list.filter((x) => x && x.price > 0).slice(0, 6).map((x) => {
    const legs = x.flights || [];
    return {
      source: "Google Flights",
      price: Math.round(x.price),
      airline: String((legs[0] && legs[0].airline) || "").slice(0, 40),
      stops: Math.max(0, legs.length - 1),
    };
  });
}

let amToken = null;
async function amadeus(q) {
  const host = (process.env.AMADEUS_HOST || "https://test.api.amadeus.com").replace(/\/$/, "");
  if (!amToken || amToken.exp < Date.now()) {
    const tr = await timed(host + "/v1/security/oauth2/token", {
      method: "POST",
      headers: { "content-type": "application/x-www-form-urlencoded" },
      body: "grant_type=client_credentials&client_id=" + encodeURIComponent(process.env.AMADEUS_CLIENT_ID) +
        "&client_secret=" + encodeURIComponent(process.env.AMADEUS_CLIENT_SECRET),
    });
    if (!tr.ok) throw new Error("amadeus token " + tr.status);
    const tj = await tr.json();
    amToken = { v: tj.access_token, exp: Date.now() + ((tj.expires_in || 1500) - 60) * 1000 };
  }
  const u = host + "/v2/shopping/flight-offers?originLocationCode=" + q.from + "&destinationLocationCode=" + q.to +
    "&departureDate=" + q.d + "&returnDate=" + q.r + "&adults=1&currencyCode=USD&max=6";
  const r = await timed(u, { headers: { authorization: "Bearer " + amToken.v } });
  if (!r.ok) throw new Error("amadeus " + r.status);
  const j = await r.json();
  return (j.data || []).map((x) => {
    const segs = ((x.itineraries || [])[0] || {}).segments || [];
    return {
      source: "Amadeus",
      price: Math.round(parseFloat(x.price && x.price.grandTotal)),
      airline: String((x.validatingAirlineCodes || [])[0] || "").slice(0, 40),
      stops: Math.max(0, segs.length - 1),
    };
  }).filter((x) => x.price > 0);
}

const SOURCES = [
  { name: "Google Flights", on: () => !!getKey(), run: serpapi },
  { name: "Amadeus", on: () => !!(process.env.AMADEUS_CLIENT_ID && process.env.AMADEUS_CLIENT_SECRET), run: amadeus },
];

exports.handler = async (event) => {
  if (event.httpMethod !== "GET") return json(405, { error: "GET only" });
  const active = SOURCES.filter((s) => s.on());
  if (!active.length) return json(503, { error: "not configured", seen: seenNames() });

  const ip = (event.headers["x-nf-client-connection-ip"] || event.headers["x-forwarded-for"] || "x").split(",")[0].trim();
  const now = Date.now();
  const recent = (hits.get(ip) || []).filter((t) => now - t < 60000);
  if (recent.length >= 6) return json(429, { error: "slow down" });
  recent.push(now); hits.set(ip, recent); if (hits.size > 5000) hits.clear();

  const p = event.queryStringParameters || {};
  const q = { from: String(p.from || "").toUpperCase(), to: String(p.to || "").toUpperCase(), d: String(p.d || ""), r: String(p.r || "") };
  if (!/^[A-Z]{3}$/.test(q.from) || !/^[A-Z]{3}$/.test(q.to)) return json(400, { error: "bad airport" });
  if (!/^\d{4}-\d{2}-\d{2}$/.test(q.d) || !/^\d{4}-\d{2}-\d{2}$/.test(q.r)) return json(400, { error: "bad date" });
  const t = Date.parse(q.d + "T00:00:00Z"), t2 = Date.parse(q.r + "T00:00:00Z");
  if (!(t >= now - 86400000 && t <= now + 330 * 86400000 && t2 >= t && t2 <= t + 30 * 86400000)) return json(400, { error: "date out of range" });

  const ck = [q.from, q.to, q.d, q.r].join("|");
  const hit = cache.get(ck);
  if (hit && now - hit.t < 3 * 3600000) return json(200, hit.v, { "Cache-Control": "public, max-age=1800" });

  const results = await Promise.allSettled(active.map((s) => s.run(q)));
  const offers = [];
  const sources = [];
  results.forEach((r, i) => {
    if (r.status === "fulfilled") { sources.push({ name: active[i].name, ok: true, count: r.value.length }); offers.push(...r.value); }
    else sources.push({ name: active[i].name, ok: false });
  });
  if (!sources.some((s) => s.ok)) return json(502, { error: "flight price services failed", sources });
  offers.sort((a, b) => a.price - b.price);
  const v = { from: q.from, to: q.to, d: q.d, r: q.r, per: "person, round trip, US dollars", sources, offers: offers.slice(0, 8), low: offers.length ? offers[0].price : null };
  cache.set(ck, { t: now, v }); if (cache.size > 500) cache.clear();
  return json(200, v, { "Cache-Control": "public, max-age=1800" });
};
