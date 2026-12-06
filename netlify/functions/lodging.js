// Live hotel prices near a mountain, from the Amadeus hotel APIs.
// Set AMADEUS_CLIENT_ID and AMADEUS_CLIENT_SECRET in Netlify: Site configuration > Environment variables.
// Optional: AMADEUS_HOST (default https://api.amadeus.com; use https://test.api.amadeus.com for test keys).
// Without keys this returns 503 and the site falls back to its normal estimates and search links.
// Optional photos: set GOOGLE_PLACES_API_KEY. Amadeus returns no pictures, so each hotel is looked up in Google Places.
// Without that key the cards show no picture. Photo lookups cost a little per hotel; results are cached 15 minutes.
// To switch provider later, replace searchHotels() and keep the returned shape the same.
const ID = process.env.AMADEUS_CLIENT_ID;
const SECRET = process.env.AMADEUS_CLIENT_SECRET;
const GKEY = process.env.GOOGLE_PLACES_API_KEY;
const HOST = (process.env.AMADEUS_HOST || "https://api.amadeus.com").replace(/\/$/, "");
const hits = new Map();
let token = null;
let tokenExp = 0;

const json = (code, obj, extra) => ({
  statusCode: code,
  headers: Object.assign({ "Content-Type": "application/json" }, extra || {}),
  body: JSON.stringify(obj),
});

async function getToken() {
  if (token && Date.now() < tokenExp) return token;
  const r = await fetch(HOST + "/v1/security/oauth2/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: "grant_type=client_credentials&client_id=" + encodeURIComponent(ID) + "&client_secret=" + encodeURIComponent(SECRET),
  });
  if (!r.ok) throw new Error("auth " + r.status);
  const j = await r.json();
  token = j.access_token;
  tokenExp = Date.now() + Math.max(0, (Number(j.expires_in) || 1500) - 60) * 1000;
  return token;
}

async function api(path, params) {
  const r = await fetch(HOST + path + "?" + new URLSearchParams(params).toString(), {
    headers: { Authorization: "Bearer " + (await getToken()) },
  });
  if (r.status === 404) return { data: [] };
  if (!r.ok) throw new Error("api " + r.status);
  return r.json();
}

// Find a place when the page did not send coordinates (free Open-Meteo geocoder, no key).
async function geocode(q) {
  const r = await fetch("https://geocoding-api.open-meteo.com/v1/search?count=1&language=en&name=" + encodeURIComponent(q));
  if (!r.ok) return null;
  const p = ((await r.json()).results || [])[0];
  return p ? { lat: p.latitude, lon: p.longitude } : null;
}

// Photo for one hotel. Returns { url, by } or null. The key never leaves the server.
async function photoFor(name, lat, lon) {
  if (!GKEY || lat == null || lon == null) return null;
  const ctl = new AbortController();
  const tm = setTimeout(() => ctl.abort(), 5000);
  try {
    const r = await fetch("https://places.googleapis.com/v1/places:searchText", {
      method: "POST",
      signal: ctl.signal,
      headers: { "Content-Type": "application/json", "X-Goog-Api-Key": GKEY, "X-Goog-FieldMask": "places.photos" },
      body: JSON.stringify({
        textQuery: name + " hotel",
        maxResultCount: 1,
        locationBias: { circle: { center: { latitude: lat, longitude: lon }, radius: 1500 } },
      }),
    });
    if (!r.ok) return null;
    const ph = ((((await r.json()).places || [])[0] || {}).photos || [])[0];
    if (!ph || !/^places\/[\w-]+\/photos\/[\w-]+$/.test(ph.name || "")) return null;
    const m = await fetch("https://places.googleapis.com/v1/" + ph.name + "/media?maxWidthPx=480&skipHttpRedirect=true&key=" + encodeURIComponent(GKEY), { signal: ctl.signal });
    if (!m.ok) return null;
    const url = (await m.json()).photoUri;
    if (typeof url !== "string" || url.indexOf("https://") !== 0) return null;
    const by = ph.authorAttributions && ph.authorAttributions[0] ? String(ph.authorAttributions[0].displayName || "").slice(0, 60) : "";
    return { url, by };
  } catch (e) {
    return null;
  } finally {
    clearTimeout(tm);
  }
}

async function searchHotels(o) {
  const near = await api("/v1/reference-data/locations/hotels/by-geocode", {
    latitude: o.lat, longitude: o.lon, radius: 25, radiusUnit: "MILE", hotelSource: "ALL",
  });
  const hotels = (near.data || []).slice(0, 30);
  if (!hotels.length) return [];
  const dist = {}, geo = {};
  hotels.forEach((h) => {
    dist[h.hotelId] = h.distance ? Number(h.distance.value) : null;
    geo[h.hotelId] = h.geoCode ? [h.geoCode.latitude, h.geoCode.longitude] : null;
  });
  const offers = await api("/v3/shopping/hotel-offers", {
    hotelIds: hotels.map((h) => h.hotelId).join(","),
    adults: o.adults, roomQuantity: o.rooms,
    checkInDate: o.checkIn, checkOutDate: o.checkOut,
    currency: "USD", bestRateOnly: "true",
  });
  const out = [];
  (offers.data || []).forEach((x) => {
    const of = (x.offers || [])[0];
    const total = of && of.price ? Number(of.price.total) : NaN;
    if (!x.available || !(total > 0) || !x.hotel) return;
    const room = of.room && of.room.description && of.room.description.text;
    out.push({
      id: x.hotel.hotelId,
      name: String(x.hotel.name || "Hotel").slice(0, 80),
      total: Math.round(total),
      perNight: Math.round(total / o.nights),
      miles: dist[x.hotel.hotelId] == null ? null : Math.round(dist[x.hotel.hotelId] * 10) / 10,
      room: room ? String(room).replace(/\s+/g, " ").slice(0, 140) : "",
    });
  });
  out.sort((a, b) => a.total - b.total);
  const top = out.slice(0, 8);
  await Promise.all(top.map(async (h) => {
    const g = geo[h.id];
    const p = g ? await photoFor(h.name, g[0], g[1]) : null;
    if (p) { h.photo = p.url; h.photoBy = p.by; }
  }));
  return top;
}

exports.handler = async (event) => {
  if (event.httpMethod !== "GET") return json(405, { error: "GET only" });
  if (!ID || !SECRET) return json(503, { error: "not configured" });

  const ip = (event.headers["x-nf-client-connection-ip"] || event.headers["x-forwarded-for"] || "x").split(",")[0].trim();
  const now = Date.now();
  const recent = (hits.get(ip) || []).filter((t) => now - t < 60000);
  if (recent.length >= 6) return json(429, { error: "slow down" });
  recent.push(now); hits.set(ip, recent); if (hits.size > 5000) hits.clear();

  const q = event.queryStringParameters || {};
  const date = /^\d{4}-\d{2}-\d{2}$/;
  if (!date.test(q.checkIn || "") || !date.test(q.checkOut || "")) return json(400, { error: "dates needed" });
  const a = Date.parse(q.checkIn + "T00:00:00Z"), b = Date.parse(q.checkOut + "T00:00:00Z");
  const nights = Math.round((b - a) / 86400000);
  if (!(nights >= 1 && nights <= 30) || a < now - 86400000 || a > now + 540 * 86400000) return json(400, { error: "bad dates" });
  const adults = Math.round(Number(q.adults));
  if (!(adults >= 1 && adults <= 9)) return json(400, { error: "adults 1 to 9" });
  const rooms = Math.min(4, Math.max(1, Math.ceil(adults / 2)));

  try {
    let lat = Number(q.lat), lon = Number(q.lon);
    if (!(Math.abs(lat) <= 90 && Math.abs(lon) <= 180) || (q.lat === undefined && q.lon === undefined)) {
      const place = typeof q.q === "string" ? q.q.slice(0, 120) : "";
      const g = place && (await geocode(place));
      if (!g) return json(404, { error: "no location" });
      lat = g.lat; lon = g.lon;
    }
    const hotels = await searchHotels({ lat, lon, adults, rooms, nights, checkIn: q.checkIn, checkOut: q.checkOut });
    return json(200, { hotels, nights, rooms, currency: "USD" }, { "Cache-Control": "public, max-age=900" });
  } catch (e) {
    return json(502, { error: "hotel service failed" });
  }
};
