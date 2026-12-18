// Trip activities: popular restaurants, bars, things to do, shops and spas near a mountain, from Google Places
// (the "Places API (New)" Text Search). Needs GOOGLE_PLACES_KEY in Netlify (Site configuration → Environment variables).
// Query: ?c=<category key>&n=<mountain name>&s=<state or region>&lat=<lat>&lon=<lon>
//        ?photo=<photo name from a result>  → sends the browser to that place photo (the key never leaves the server).
// Each answer is kept by Netlify's cache for 30 days (photos 7 days), so each mountain and category is only
// looked up about once a month, which keeps the Google bill inside its free monthly amount for most sites.
const KEY = process.env.GOOGLE_PLACES_KEY || "";
const hits = new Map();
const mem = new Map();

// What each category button searches for. Keep these in step with ACTS in js/3-upgrades/61-trip-activities.js.
const CATS = {
  restaurants: "best restaurants", bars: "bars and apres ski", coffee: "coffee shops and breakfast",
  tubing: "snow tubing", snowmobile: "snowmobile tours", sleigh: "sleigh rides", snowshoe: "snowshoeing and cross country skiing", hiking: "winter hiking trails", sights: "top tourist attractions and scenic viewpoints",
  skishops: "ski and snowboard shops", shopping: "shopping and boutiques", grocery: "grocery stores",
  spa: "day spa massage", hotsprings: "hot springs", wellness: "yoga and wellness studio",
};
const PRICE = { PRICE_LEVEL_FREE: 0, PRICE_LEVEL_INEXPENSIVE: 1, PRICE_LEVEL_MODERATE: 2, PRICE_LEVEL_EXPENSIVE: 3, PRICE_LEVEL_VERY_EXPENSIVE: 4 };

const out = (code, obj, cdnSec, browserSec) => ({
  statusCode: code,
  headers: Object.assign({ "Content-Type": "application/json", "Cache-Control": browserSec ? "public, max-age=" + browserSec : "no-store" },
    cdnSec ? { "Netlify-CDN-Cache-Control": "public, durable, s-maxage=" + cdnSec + ", stale-while-revalidate=86400" } : {}),
  body: JSON.stringify(obj),
});
const km = (a, b, c, d) => { const r = Math.PI / 180, x = Math.sin((c - a) * r / 2) ** 2 + Math.cos(a * r) * Math.cos(c * r) * Math.sin((d - b) * r / 2) ** 2; return 12742 * Math.asin(Math.sqrt(x)); };
const cut = (s, n) => String(s || "").slice(0, n);

exports.handler = async (event) => {
  if (event.httpMethod !== "GET") return out(405, { error: "GET only" });
  const ip = (event.headers["x-nf-client-connection-ip"] || event.headers["x-forwarded-for"] || "x").split(",")[0].trim();
  const now = Date.now(), recent = (hits.get(ip) || []).filter((t) => now - t < 60000);
  if (recent.length >= 40) return out(429, { error: "slow down" });
  recent.push(now); hits.set(ip, recent); if (hits.size > 5000) hits.clear();
  if (!KEY) return out(503, { error: "no key", msg: "Add GOOGLE_PLACES_KEY in Netlify to show places." });
  const q = event.queryStringParameters || {};

  // A place photo: ask Google for the picture's web address and send the browser there.
  if (q.photo) {
    const name = String(q.photo);
    if (!/^places\/[A-Za-z0-9_-]{5,200}\/photos\/[A-Za-z0-9_-]{5,600}$/.test(name)) return out(400, { error: "bad photo" });
    try {
      const r = await fetch("https://places.googleapis.com/v1/" + name + "/media?maxWidthPx=640&skipHttpRedirect=true", { headers: { "X-Goog-Api-Key": KEY }, signal: AbortSignal.timeout(10000) });
      const j = await r.json().catch(() => ({}));
      if (!r.ok || !j.photoUri) return out(404, { error: "no photo" });
      return { statusCode: 302, headers: { Location: j.photoUri, "Cache-Control": "public, max-age=86400", "Netlify-CDN-Cache-Control": "public, durable, s-maxage=604800" }, body: "" };
    } catch (e) { return out(502, { error: "photo failed" }); }
  }

  const c = String(q.c || ""), what = CATS[c];
  const n = cut(q.n, 60).replace(/[^\p{L}\p{N} .,'&()\-]/gu, "").trim(), s = cut(q.s, 30).replace(/[^\p{L}\p{N} .,\-]/gu, "").trim();
  const lat = Math.round(parseFloat(q.lat) * 100) / 100, lon = Math.round(parseFloat(q.lon) * 100) / 100, hasLL = isFinite(lat) && isFinite(lon) && Math.abs(lat) <= 90 && Math.abs(lon) <= 180;
  if (!what || !n) return out(400, { error: "bad request" });
  const key = [c, n, s, hasLL ? lat + "," + lon : ""].join("|");
  const m = mem.get(key);
  if (m && now - m.t < 864e5) return out(200, m.v, 2592000, 3600);

  const body = { textQuery: what + " near " + n + (s ? ", " + s : ""), pageSize: 20, languageCode: "en" };
  if (hasLL) body.locationBias = { circle: { center: { latitude: lat, longitude: lon }, radius: 25000 } };
  try {
    const r = await fetch("https://places.googleapis.com/v1/places:searchText", {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-Goog-Api-Key": KEY,
        "X-Goog-FieldMask": "places.id,places.displayName,places.shortFormattedAddress,places.rating,places.userRatingCount,places.priceLevel,places.websiteUri,places.googleMapsUri,places.primaryTypeDisplayName,places.photos,places.location,places.businessStatus" },
      body: JSON.stringify(body), signal: AbortSignal.timeout(12000),
    });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) { console.log("places: Google", r.status, JSON.stringify(j).slice(0, 300)); return out(502, { error: "places source failed" }); }
    let list = (j.places || []).filter((p) => p.businessStatus !== "CLOSED_PERMANENTLY" && p.displayName).map((p) => {
      const ph = (p.photos || [])[0], at = ph && (ph.authorAttributions || [])[0];
      const d = hasLL && p.location ? km(lat, lon, p.location.latitude, p.location.longitude) : null;
      return { id: p.id, n: cut(p.displayName.text, 80), addr: cut(p.shortFormattedAddress, 90), r: p.rating || null, c: p.userRatingCount || 0,
        p: p.priceLevel in PRICE ? PRICE[p.priceLevel] : null, web: cut(p.websiteUri, 300), map: cut(p.googleMapsUri, 300),
        type: cut(p.primaryTypeDisplayName && p.primaryTypeDisplayName.text, 40), ph: ph ? ph.name : "", pa: at ? cut(at.displayName, 50) : "", pu: at ? cut(at.uri, 200) : "",
        mi: d == null ? null : Math.round(d * 0.621 * 10) / 10 };
    });
    if (hasLL) list = list.filter((x) => x.mi == null || x.mi <= 30);
    // Most popular first: a high rating from many people beats a perfect rating from a few.
    const score = (x) => (x.r || 0) * Math.log10((x.c || 0) + 10);
    const rated = list.filter((x) => x.c >= 15);
    list = (rated.length >= 6 ? rated : list).sort((a, b) => score(b) - score(a)).slice(0, 12);
    const v = { places: list };
    mem.set(key, { t: now, v }); if (mem.size > 500) mem.clear();
    return out(200, v, list.length ? 2592000 : 0, list.length ? 3600 : 0);
  } catch (e) {
    console.log("places failed:", e.message);
    return out(502, { error: "places source failed" });
  }
};
