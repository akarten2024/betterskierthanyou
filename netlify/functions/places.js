// Trip activities: places to eat, drink, play, shop and relax near a mountain. Free, no key, no card:
//  1. Wikivoyage (the free travel guide written by travelers): the town's hand-picked "Eat", "Drink", "Do", "See" and
//     "Buy" listings, with a short description. These come first, marked as in the travel guide.
//  2. OpenStreetMap (through its Nominatim search): other nearby places, with address, website and cuisine. Guide picks
//     for businesses (restaurants, bars, shops, spas) are only kept if they're also on the map, since guides go out of date.
// Query: ?c=<kind>&n=<mountain name>&s=<state or region>&lat=<lat>&lon=<lon>  (lat/lon optional: found by name if missing)
// Netlify keeps each answer for 30 days, so each mountain and kind is only looked up about once a month.
// Wikivoyage text is CC BY-SA and OpenStreetMap data is ODbL: the page must credit both (it does, under the list).
const UA = "SkiTripKit/1.0 (ski trip planner; netlify function)";
const hits = new Map();
const mem = new Map();
const geo = new Map();

// What each kind looks for. wv: Wikivoyage listing types; kw: words a listing must mention; osm: Overpass filters;
// r: how far to look (meters). Keep the keys in step with ACTS in js/3-upgrades/61-trip-activities.js.
const K = {
  restaurants: { wv: ["eat"], not: /grocer|deliver|supermarket|coffee shop/i, q: ["restaurant"], t: /^(restaurant|fast_food|food_court)$/, r: 12, type: "Restaurant", biz: 1 },
  bars: { wv: ["drink"], q: ["bar", "pub"], t: /^(bar|pub|biergarten|nightclub|brewery|distillery|winery|restaurant)$/, r: 12, type: "Bar", biz: 1 },
  coffee: { wv: ["eat", "drink"], kw: /coffee|caf[eé]|espresso|breakfast|bakery|bagel|pastr/i, q: ["cafe", "bakery"], t: /^(cafe|bakery|coffee)$/, r: 12, type: "Cafe", biz: 1 },
  tubing: { wv: ["do"], kw: /tubing|tube park|sledd|toboggan|coaster/i, q: ["tubing", "sledding"], r: 30, type: "Tubing and sledding" },
  snowmobile: { wv: ["do"], kw: /snowmobil/i, q: ["snowmobile"], r: 40, type: "Snowmobile tours" },
  sleigh: { wv: ["do", "eat"], kw: /sleigh|dog ?sled|horse[- ]drawn/i, q: ["sleigh"], r: 40, type: "Sleigh rides" },
  snowshoe: { wv: ["do"], kw: /snowshoe|nordic|cross[- ]country/i, q: ["nordic center", "snowshoe"], r: 30, type: "Snowshoe and Nordic" },
  hiking: { wv: ["do", "see"], kw: /hik|trail|walk|snowshoe/i, q: ["trailhead"], r: 20, type: "Trail" },
  sights: { wv: ["see"], q: ["attraction", "museum"], not: /^(yes|apartments|house|hotel)$/, r: 25, type: "Sight" },
  skishops: { wv: ["buy", "do"], kw: /\bski|snowboard|rental|tune/i, q: ["ski shop", "ski rental"], r: 15, type: "Ski and board shop", biz: 1 },
  shopping: { wv: ["buy"], not: /grocer|supermarket|liquor/i, q: ["clothes", "gift shop"], t: /^(clothes|boutique|gift|jewelry|art|books|shoes|chocolate|confectionery|antiques|mall|department_store|outdoor|sports)$/, r: 15, type: "Shop", biz: 1 },
  grocery: { wv: ["buy", "eat"], kw: /grocer|market|supermarket|liquor|deliver/i, q: ["supermarket", "liquor store"], t: /^(supermarket|greengrocer|alcohol|convenience|wine)$/, r: 25, type: "Groceries", biz: 1 },
  spa: { wv: ["do", "sleep"], kw: /\bspas?\b|massage|sauna/i, q: ["spa", "massage"], t: /^(beauty|massage|spa|sauna|public_bath|hotel|resort)$/, r: 20, type: "Spa", biz: 1 },
  hotsprings: { wv: ["do", "see"], kw: /hot springs?|hot pools?|thermal/i, q: ["hot springs pool", "hot springs resort"], t: /^(public_bath|swimming_pool|resort|hotel|hot_spring|spa|water_park|sports_centre)$/, r: 90, type: "Hot springs" },
  wellness: { wv: ["do"], kw: /yoga|pilates|fitness|wellness|recovery/i, q: ["yoga", "fitness"], t: /^(fitness_centre|sports_centre|yoga|studio|sports_hall)$/, r: 20, type: "Yoga and wellness", biz: 1 },
};

const out = (code, obj, cdnSec, browserSec) => ({
  statusCode: code,
  headers: Object.assign({ "Content-Type": "application/json", "Cache-Control": browserSec ? "public, max-age=" + browserSec : "no-store" },
    cdnSec ? { "Netlify-CDN-Cache-Control": "public, durable, s-maxage=" + cdnSec + ", stale-while-revalidate=86400" } : {}),
  body: JSON.stringify(obj),
});
const mi = (a, b, c, d) => { const r = Math.PI / 180, x = Math.sin((c - a) * r / 2) ** 2 + Math.cos(a * r) * Math.cos(c * r) * Math.sin((d - b) * r / 2) ** 2; return 7918 * Math.asin(Math.sqrt(x)); };
const cut = (s, n) => String(s || "").slice(0, n);
const norm = (s) => String(s || "").toLowerCase().replace(/^the\s+/, "").replace(/[^a-z0-9]/g, "");
const url = (u) => { u = String(u || "").trim(); if (!u) return ""; if (!/^https?:\/\//i.test(u)) u = "https://" + u; return /^https?:\/\/[^\s"<>]+$/i.test(u) ? cut(u, 300) : ""; };
const commons = (f) => { f = String(f || "").replace(/^(File|Image):/i, "").trim(); return f ? "https://commons.wikimedia.org/wiki/Special:FilePath/" + encodeURIComponent(f.replace(/ /g, "_")) + "?width=640" : ""; };
/* Photo credit from Wikimedia Commons (author and license), which their licenses require. A photo whose credit
   can't be read is dropped rather than shown without it. */
const fileOf = (u) => { u = String(u || ""); let m = u.match(/Special:FilePath\/([^?]+)/); if (m) return decodeURIComponent(m[1]).replace(/_/g, " ");
  m = u.match(/upload\.wikimedia\.org\/wikipedia\/commons\/(?:thumb\/)?[0-9a-f]\/[0-9a-f]{2}\/([^/?]+)/); return m ? decodeURIComponent(m[1]).replace(/_/g, " ") : ""; };
const strip = (h) => String(h || "").replace(/<[^>]*>/g, "").replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#0?39;/g, "'").replace(/&nbsp;/g, " ").replace(/\s+/g, " ").trim();
async function credits(list) {
  const files = [...new Set(list.filter((p) => p.img).map((p) => fileOf(p.img)).filter(Boolean))].slice(0, 40);
  const cr = {};
  if (files.length) {
    try {
      const j = await getJSON("https://commons.wikimedia.org/w/api.php?action=query&format=json&prop=imageinfo&iiprop=extmetadata&iiextmetadatafilter=Artist|LicenseShortName&titles=" + encodeURIComponent(files.map((f) => "File:" + f).join("|")));
      Object.values((j.query && j.query.pages) || {}).forEach((pg) => {
        const m = pg.imageinfo && pg.imageinfo[0] && pg.imageinfo[0].extmetadata; if (!m) return;
        const a = cut(strip(m.Artist && m.Artist.value), 80), l = cut(strip(m.LicenseShortName && m.LicenseShortName.value), 40);
        if (!l) return;
        const t = String(pg.title || "").replace(/^File:/, "");
        cr[t.toLowerCase()] = { a: a || "Unknown author", l, u: "https://commons.wikimedia.org/wiki/" + encodeURIComponent((pg.title || "").replace(/ /g, "_")) };
      });
    } catch (e) {}
  }
  list.forEach((p) => { if (!p.img) return; const c = cr[fileOf(p.img).toLowerCase()]; if (c) p.cr = c; else p.img = ""; });
}
const dirs = (name, lat, lon) => "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(name + (lat != null ? " " + lat + "," + lon : ""));
async function getJSON(u, opt) { const r = await fetch(u, Object.assign({ headers: { "User-Agent": UA, Accept: "application/json" }, signal: AbortSignal.timeout(9000) }, opt || {})); if (!r.ok) throw new Error(u.split("?")[0] + " " + r.status); return r.json(); }

// Where the mountain is, when the page didn't know: OpenStreetMap's place search.
async function locate(n, s) {
  const k = n + "|" + s; if (geo.has(k)) return geo.get(k);
  const j = await getJSON("https://nominatim.openstreetmap.org/search?format=json&limit=1&q=" + encodeURIComponent(n + " ski area, " + s)).catch(() => []);
  const j2 = j && j[0] ? j : await getJSON("https://nominatim.openstreetmap.org/search?format=json&limit=1&q=" + encodeURIComponent(n + ", " + s)).catch(() => []);
  const v = j2 && j2[0] ? [+j2[0].lat, +j2[0].lon] : null; geo.set(k, v); return v;
}

// ---------- Wikivoyage ----------
// Turns wiki markup into plain text: links, bold, small templates and tags.
function plain(t) {
  t = String(t || "");
  for (let i = 0; i < 4 && /\{\{[^{}]*\}\}/.test(t); i++) t = t.replace(/\{\{\s*(?:USD|CAD|AUD|EUR|price)\s*\|\s*([^{}|]*)[^{}]*\}\}/gi, "$$$1").replace(/\{\{[^{}]*\}\}/g, "");
  return t.replace(/<ref[^>]*\/>|<ref[\s\S]*?<\/ref>/gi, "").replace(/<[^>]+>/g, "").replace(/\[\[(?:[^\]|]*\|)?([^\]]*)\]\]/g, "$1")
    .replace(/\[https?:\/\/\S+\s+([^\]]*)\]/g, "$1").replace(/\[https?:\/\/\S+\]/g, "").replace(/'{2,}/g, "").replace(/\s+/g, " ").trim();
}
// Finds every {{eat|...}}, {{drink|...}}, {{do|...}}, {{see|...}}, {{buy|...}}, {{sleep|...}} and {{listing|type=...}}.
function listings(wt) {
  const res = [], re = /\{\{\s*(eat|drink|do|see|buy|sleep|listing)\s*\|/gi; let m;
  while ((m = re.exec(wt))) {
    let i = m.index + 2, depth = 1, j = i;
    for (; j < wt.length - 1 && depth > 0; j++) { if (wt[j] === "{" && wt[j + 1] === "{") { depth++; j++; } else if (wt[j] === "}" && wt[j + 1] === "}") { depth--; j++; } }
    const body = wt.slice(m.index + m[0].length, j - 2), p = {};
    let d = 0, cur = "";
    const parts = [];
    for (let x = 0; x < body.length; x++) { const c = body[x], c2 = body.slice(x, x + 2);
      if (c2 === "{{" || c2 === "[[") { d++; cur += c2; x++; continue; } if (c2 === "}}" || c2 === "]]") { d--; cur += c2; x++; continue; }
      if (c === "|" && d === 0) { parts.push(cur); cur = ""; continue; } cur += c; }
    parts.push(cur);
    parts.forEach((s) => { const e = s.indexOf("="); if (e > 0) p[s.slice(0, e).trim().toLowerCase()] = s.slice(e + 1).trim(); });
    const type = (m[1].toLowerCase() === "listing" ? p.type || "" : m[1]).toLowerCase();
    if (p.name) res.push({ type, p });
    re.lastIndex = j;
  }
  return res;
}
async function guide(lat, lon) {
  const g = await getJSON("https://en.wikivoyage.org/w/api.php?action=query&list=geosearch&format=json&gslimit=3&gsradius=10000&gscoord=" + lat + "|" + lon);
  const pg = ((g.query || {}).geosearch || [])[0];
  if (!pg) return { title: "", items: [] };
  const j = await getJSON("https://en.wikivoyage.org/w/api.php?action=parse&prop=wikitext&format=json&formatversion=2&redirects=1&page=" + encodeURIComponent(pg.title));
  return { title: pg.title, items: listings(((j.parse || {}).wikitext) || "") };
}

// ---------- OpenStreetMap ----------
// Nominatim's search, kept inside a box around the mountain. Its rules allow about one search a second, so a kind's
// two searches run one after the other.
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
async function nearby(k, lat, lon) {
  const dLat = k.r / 69, dLon = k.r / (69 * Math.max(0.2, Math.cos(lat * Math.PI / 180)));
  const box = [lon - dLon, lat + dLat, lon + dLon, lat - dLat].map((x) => x.toFixed(4)).join(",");
  const all = [];
  for (let i = 0; i < k.q.length; i++) {
    if (i) await wait(1100);
    try {
      const j = await getJSON("https://nominatim.openstreetmap.org/search?format=jsonv2&bounded=1&limit=40&extratags=1&addressdetails=1&viewbox=" + box + "&q=" + encodeURIComponent(k.q[i]));
      if (Array.isArray(j)) all.push(...j);
    } catch (e) { console.log("places: nominatim", e.message); }
  }
  return all;
}
const nice = (s) => String(s || "").split(";")[0].replace(/_/g, " ").replace(/^./, (c) => c.toUpperCase());

exports.handler = async (event) => {
  if (event.httpMethod !== "GET") return out(405, { error: "GET only" });
  const ip = (event.headers["x-nf-client-connection-ip"] || event.headers["x-forwarded-for"] || "x").split(",")[0].trim();
  const now = Date.now(), recent = (hits.get(ip) || []).filter((t) => now - t < 60000);
  if (recent.length >= 30) return out(429, { error: "slow down" });
  recent.push(now); hits.set(ip, recent); if (hits.size > 5000) hits.clear();

  const q = event.queryStringParameters || {};
  const c = String(q.c || ""), k = K[c];
  const n = cut(q.n, 60).replace(/[^\p{L}\p{N} .,'&()\-]/gu, "").trim(), s = cut(q.s, 30).replace(/[^\p{L}\p{N} .,\-]/gu, "").trim();
  if (!k || !n) return out(400, { error: "bad request" });
  let lat = parseFloat(q.lat), lon = parseFloat(q.lon);
  const key = [c, n, s, isFinite(lat) ? lat.toFixed(2) + "," + lon.toFixed(2) : ""].join("|");
  const m = mem.get(key);
  if (m && now - m.t < 864e5) return out(200, m.v, 2592000, 3600);

  try {
    if (!(isFinite(lat) && isFinite(lon) && Math.abs(lat) <= 90 && Math.abs(lon) <= 180)) { const g = await locate(n, s); if (!g) return out(404, { error: "mountain not found" }); [lat, lon] = g; }
    lat = Math.round(lat * 1000) / 1000; lon = Math.round(lon * 1000) / 1000;
    const [gd, osm] = await Promise.all([guide(lat, lon).catch((e) => { console.log("places: wikivoyage", e.message); return { title: "", items: [] }; }), nearby(k, lat, lon)]);

    // From the travel guide: the right listing types, and for some kinds only listings that mention the right words.
    const picks = gd.items.filter((x) => k.wv.includes(x.type)).map((x) => {
      const p = x.p, txt = plain(p.content || p.description || ""), name = plain(p.name);
      if (k.kw && !k.kw.test(name + " " + txt + " " + plain(p.alt))) return null;
      if (k.not && k.not.test(name + " " + txt)) return null;
      const la = parseFloat(p.lat), lo = parseFloat(p.long || p.lon), d = isFinite(la) && isFinite(lo) ? mi(lat, lon, la, lo) : null;
      return { n: cut(name, 80), addr: cut(plain(p.address), 90), web: url(p.url), map: dirs(name + " " + (gd.title || n), isFinite(la) ? la : null, lo), type: k.type,
        desc: cut(txt, 260) + (txt.length > 260 ? "…" : ""), price: cut(plain(p.price), 60), hours: cut(plain(p.hours), 80), img: commons(p.image), mi: d == null ? null : Math.round(d * 10) / 10, g: 1 };
    }).filter((x) => x && x.n && x.n.length > 1 && (x.mi == null || x.mi <= k.r + 5));

    // From the map: the right kinds of place, chains last, places with a website and hours higher, nearer higher.
    const map = osm.map((e) => {
      const t = e.extratags || {}, ad = e.address || {}, la = +e.lat, lo = +e.lon, name = e.name || "";
      if (!name || !isFinite(la) || (k.t && !k.t.test(e.type || "")) || (k.not && k.not.test(e.type || ""))) return null;
      if (/^(highway|aerialway|boundary|place|landuse|railway|waterway|piste)$/.test(e.category || "") || (e.category === "building" && !k.t)) return null; // roads, lifts and towns that share a name
      const d = mi(lat, lon, la, lo), addr = [[ad.house_number, ad.road].filter(Boolean).join(" "), ad.village || ad.town || ad.city || ad.hamlet].filter(Boolean).join(", ");
      const score = (t.website || t["contact:website"] ? 2 : 0) + (t.opening_hours ? 1 : 0) + (t.cuisine ? 0.5 : 0) + (t.wikidata ? 2 : 0) + (t.brand || t["brand:wikidata"] ? -3 : 0) - d / 4;
      return { n: cut(name, 80), addr: cut(addr, 90), web: url(t.website || t["contact:website"] || t.url), map: dirs(name, la.toFixed(5), lo.toFixed(5)),
        type: cut(t.cuisine ? nice(t.cuisine) : k.type, 40), desc: "", price: "", hours: cut(t.opening_hours, 80),
        img: /^https:\/\/upload\.wikimedia\.org\//.test(t.image || "") ? t.image : commons(t.wikimedia_commons), mi: Math.round(d * 10) / 10, s: score, k: norm(name) };
    }).filter(Boolean);
    // A guide pick matches a map place when the names agree (or one contains the other). Businesses must match.
    const find = (n2) => { const a = norm(n2); return a.length < 3 ? null : map.find((x) => x.k === a || (a.length >= 5 && x.k.length >= 5 && (x.k.includes(a) || a.includes(x.k)))); };
    const used = new Set();
    const kept = picks.map((x) => { const f = find(x.n); if (f) { used.add(f); return Object.assign({}, x, { addr: x.addr || f.addr, web: x.web || f.web, map: f.map, mi: f.mi, hours: x.hours || f.hours, img: x.img || f.img }); } return k.biz ? null : x; }).filter(Boolean);
    const seen = new Set(kept.map((x) => norm(x.n)));
    const more = map.filter((x) => !used.has(x) && !seen.has(x.k) && (seen.add(x.k), true)).sort((a, b) => b.s - a.s);
    more.forEach((x) => { delete x.s; delete x.k; });
    picks.length = 0; picks.push(...kept);

    const list = picks.slice(0, 12).concat(more).slice(0, 12);
    await credits(list);
    const v = { places: list, guide: gd.title ? { title: gd.title, url: "https://en.wikivoyage.org/wiki/" + encodeURIComponent(gd.title.replace(/ /g, "_")) } : null };
    mem.set(key, { t: now, v }); if (mem.size > 500) mem.clear();
    return out(200, v, list.length ? 2592000 : 86400, 3600);
  } catch (e) {
    console.log("places failed:", e.message);
    return out(502, { error: "places source failed" });
  }
};
