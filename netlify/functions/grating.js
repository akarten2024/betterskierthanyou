// Google star rating and review count for one mountain, from Google Places API (New).
// Set GOOGLE_PLACES_API_KEY in Netlify: Site configuration > Environment variables. Without it this answers 503 and
// the site just leaves the Google part out of the Pip rating.
// GET ?n=<mountain name>&s=<state or region>&c=<country>  ->  {r: 4.6, n: 12345, u: "<Google Maps link>"}
// Cost: finding the place asks only for its id (free at Google). The rating and review count are a paid kind of
// request with a free monthly amount, so set a daily cap on it in Google Cloud. Place ids may be kept; the rating
// itself is only kept in memory for an hour.
const NAMES = new Set(require("./mtnames.json"));
const KEY = process.env.GOOGLE_PLACES_API_KEY;
const IDS = new Map();   // mountain -> Google place id ("" when not found)
const HOT = new Map();   // mountain -> {t, body}
const hits = new Map();

const json = (code, obj, extra) => ({ statusCode: code, headers: Object.assign({ "Content-Type": "application/json" }, extra || {}), body: JSON.stringify(obj) });
const clip = (s) => String(s || "").replace(/[^\p{L}\p{N} .,'()&\-\/]/gu, "").slice(0, 60);

async function g(url, opt, ms) {
  const ctl = new AbortController(), tm = setTimeout(() => ctl.abort(), ms || 6000);
  try { return await fetch(url, Object.assign({ signal: ctl.signal }, opt)); } finally { clearTimeout(tm); }
}

async function placeId(n, s, c) {
  if (IDS.has(n)) return IDS.get(n);
  const r = await g("https://places.googleapis.com/v1/places:searchText", {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-Goog-Api-Key": KEY, "X-Goog-FieldMask": "places.id" },
    body: JSON.stringify({ textQuery: n + " ski area, " + [s, c].filter(Boolean).join(", "), pageSize: 1, languageCode: "en" }),
  });
  if (!r.ok) throw Object.assign(new Error("search " + r.status), { code: r.status });
  const j = await r.json();
  const id = (j.places && j.places[0] && j.places[0].id) || "";
  IDS.set(n, id); if (IDS.size > 2000) IDS.clear();
  return id;
}

exports.handler = async (event) => {
  if (!KEY) return json(503, { error: "not configured" });
  const q = event.queryStringParameters || {};
  const n = typeof q.n === "string" ? q.n : "";
  if (!NAMES.has(n)) return json(400, { error: "unknown mountain" });

  const h = HOT.get(n);
  if (h && Date.now() - h.t < 3600e3) return json(200, h.body, { "Cache-Control": "private, max-age=3600" });

  const ip = (event.headers["x-nf-client-connection-ip"] || event.headers["x-forwarded-for"] || "x").split(",")[0].trim();
  const now = Date.now(), recent = (hits.get(ip) || []).filter((t) => now - t < 60000);
  if (recent.length >= 15) return json(429, { error: "slow down" });
  recent.push(now); hits.set(ip, recent); if (hits.size > 5000) hits.clear();

  try {
    const id = await placeId(n, clip(q.s), clip(q.c));
    if (!id) return json(404, { error: "not found" });
    const r = await g("https://places.googleapis.com/v1/places/" + encodeURIComponent(id), {
      headers: { "X-Goog-Api-Key": KEY, "X-Goog-FieldMask": "rating,userRatingCount,googleMapsUri" },
    });
    if (!r.ok) return json(r.status === 429 ? 429 : 502, { error: "google " + r.status });
    const j = await r.json();
    if (!(j.rating > 0) || !(j.userRatingCount > 0)) return json(404, { error: "no rating" });
    const body = { r: Math.round(j.rating * 10) / 10, n: j.userRatingCount, u: j.googleMapsUri || "" };
    HOT.set(n, { t: Date.now(), body }); if (HOT.size > 1000) HOT.clear();
    return json(200, body, { "Cache-Control": "private, max-age=3600" });
  } catch (e) {
    return json(e.code === 429 ? 429 : 502, { error: "lookup failed" });
  }
};
