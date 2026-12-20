// Real driving distance and time from home to a mountain, for the trip planner's "Drive" option.
// Free, no key: the mountain is found on OpenStreetMap (Nominatim) when the page doesn't already know where it is,
// and the road route comes from the public OSRM route server (router.project-osrm.org).
// Query: ?from=<lat>,<lon> (rounded by the page) &n=<mountain> &s=<state> &c=<country>  [&to=<lat>,<lon> if known]
// Also finds where a ZIP code or a mountain is (see ?geo= below).
// Replies { mi, mins, to:[lat,lon] }  (one way). 404 when there is no road route (another continent, an island).
// Netlify keeps each answer for 30 days, so each home area and mountain pair is only routed about once a month.
const UA = "SkiTripKit/1.0 (ski trip planner; netlify function)";
const hits = new Map();
const geo = new Map();

const json = (code, obj, cache) => ({
  statusCode: code,
  headers: Object.assign({ "Content-Type": "application/json" }, cache ? { "Cache-Control": "public, max-age=86400", "Netlify-CDN-Cache-Control": "public, durable, s-maxage=2592000" } : {}),
  body: JSON.stringify(obj),
});
const ll = (v) => { const m = String(v || "").split(",").map(Number); return m.length === 2 && m.every((x) => isFinite(x)) && Math.abs(m[0]) <= 90 && Math.abs(m[1]) <= 180 ? m : null; };
async function getJSON(u) {
  const r = await fetch(u, { headers: { "User-Agent": UA, Accept: "application/json" }, signal: AbortSignal.timeout(9000) });
  if (!r.ok) throw new Error(String(r.status));
  return r.json();
}
async function locate(n, s, c) {
  const k = n + "|" + s + "|" + c; if (geo.has(k)) return geo.get(k);
  // By name first: that usually lands on the resort base or its town, where the road ends. "Ski area" searches
  // land on the mountain itself, which can route over slow back roads, so they are only a fallback.
  const qs = [n + ", " + s + ", " + c, n + " ski area, " + s + ", " + c, n + ", " + c];
  let v = null;
  for (const q of qs) {
    const j = await getJSON("https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&q=" + encodeURIComponent(q)).catch(() => []);
    if (j && j[0]) { v = [+j[0].lat, +j[0].lon]; break; }
    await new Promise((r) => setTimeout(r, 1100)); // Nominatim allows one request a second
  }
  geo.set(k, v); return v;
}

exports.handler = async (event) => {
  const ip = (event.headers["x-nf-client-connection-ip"] || event.headers["x-forwarded-for"] || "x").split(",")[0].trim();
  const now = Date.now(), recent = (hits.get(ip) || []).filter((t) => now - t < 60000);
  if (recent.length >= 20) return json(429, { error: "slow down" });
  recent.push(now); hits.set(ip, recent); if (hits.size > 5000) hits.clear();

  const q = event.queryStringParameters || {};
  // Where is a place? ?geo=zip&z=93546 (a US ZIP code) or ?geo=mtn&n=<mountain>&s=<state>&c=<country>. Replies {lat,lon}.
  // Used when someone types a ZIP code or a ski resort as the place they leave from.
  if (q.geo === "zip") {
    const z = String(q.z || "").match(/^\d{5}$/); if (!z) return json(400, { error: "need a 5-digit ZIP" });
    const j = await getJSON("https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&countrycodes=us&postalcode=" + z[0]).catch(() => []);
    return j && j[0] ? json(200, { lat: +(+j[0].lat).toFixed(3), lon: +(+j[0].lon).toFixed(3) }, true) : json(404, { error: "ZIP not found" }, true);
  }
  if (q.geo === "mtn") {
    const v = await locate(String(q.n || "").slice(0, 80), String(q.s || "").slice(0, 40), String(q.c || "").slice(0, 40));
    return v ? json(200, { lat: +v[0].toFixed(3), lon: +v[1].toFixed(3) }, true) : json(404, { error: "not found" }, true);
  }
  const from = ll(q.from), n = String(q.n || "").slice(0, 80), s = String(q.s || "").slice(0, 40), c = String(q.c || "").slice(0, 40);
  if (!from || !n) return json(400, { error: "need from and n" });
  const to = ll(q.to) || (await locate(n, s, c));
  if (!to) return json(404, { error: "mountain not found" }, true);
  try {
    const r = await getJSON("https://router.project-osrm.org/route/v1/driving/" + from[1] + "," + from[0] + ";" + to[1] + "," + to[0] + "?overview=false");
    const rt = r && r.code === "Ok" && r.routes && r.routes[0];
    if (!rt) return json(404, { error: "no road route", to }, true);
    return json(200, { mi: Math.round(rt.distance / 1609.34), mins: Math.round(rt.duration / 60), to }, true);
  } catch (e) {
    if (e.message === "400") return json(404, { error: "no road route", to }, true); // e.g. across an ocean
    console.log("drive: route failed", e.message);
    return json(502, { error: "route service failed" });
  }
};
