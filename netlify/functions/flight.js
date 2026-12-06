// Looks up the scheduled takeoff and landing time of a flight from its flight number and date.
// Uses the AeroDataBox flight API. Set these in Netlify: Site configuration > Environment variables.
//   FLIGHT_API_KEY       your key (required)
//   FLIGHT_API_BASE      optional. Default https://prod.api.market/api/v1/aedbx/aerodatabox (API.market).
//                        For RapidAPI use https://aerodatabox.p.rapidapi.com
//   FLIGHT_API_KEY_HEADER optional. Default x-api-market-key. For RapidAPI use x-rapidapi-key
//   FLIGHT_API_HOST      optional. RapidAPI only: aerodatabox.p.rapidapi.com
// Without a key this returns 503 and the site lets people type the times instead.
// To switch provider later, replace lookup() and keep the returned shape the same.
const KEY = process.env.FLIGHT_API_KEY;
const BASE = (process.env.FLIGHT_API_BASE || "https://prod.api.market/api/v1/aedbx/aerodatabox").replace(/\/$/, "");
const KEY_HEADER = process.env.FLIGHT_API_KEY_HEADER || "x-api-market-key";
const HOST = process.env.FLIGHT_API_HOST;
const hits = new Map();
const cache = new Map();

const json = (code, obj, extra) => ({
  statusCode: code,
  headers: Object.assign({ "Content-Type": "application/json" }, extra || {}),
  body: JSON.stringify(obj),
});

// "2027-02-10 08:15-07:00" or "2027-02-10T08:15:00-07:00" -> { date, tm }
function parseLocal(s) {
  const m = String(s || "").match(/(\d{4}-\d{2}-\d{2})[T ](\d{2}):(\d{2})/);
  return m ? { date: m[1], tm: m[2] + ":" + m[3] } : null;
}
// Reads both response styles the provider has used: scheduledTime.local and scheduledTimeLocal.
function sched(end) {
  end = end || {};
  return parseLocal((end.scheduledTime && (end.scheduledTime.local || end.scheduledTime)) || end.scheduledTimeLocal);
}
function airport(end) {
  const a = (end && end.airport) || {};
  return String(a.iata || "").slice(0, 3);
}

async function lookup(code, date) {
  const headers = { Accept: "application/json" };
  headers[KEY_HEADER] = KEY;
  if (HOST) headers["x-rapidapi-host"] = HOST;
  const r = await fetch(BASE + "/flights/number/" + encodeURIComponent(code) + "/" + date, { headers });
  if (r.status === 404 || r.status === 204) return null;
  if (r.status === 429) { const e = new Error("rate"); e.rate = true; throw e; }
  if (!r.ok) throw new Error("upstream " + r.status);
  const list = await r.json();
  const items = Array.isArray(list) ? list : list ? [list] : [];
  // keep only the flight that leaves on the requested local date
  for (const x of items) {
    const dep = sched(x.departure), arr = sched(x.arrival);
    if (!dep || !arr || dep.date !== date) continue;
    return {
      dep: { tm: dep.tm, ap: airport(x.departure) },
      arr: { tm: arr.tm, ap: airport(x.arrival), nextDay: arr.date !== dep.date },
      airline: String((x.airline && x.airline.name) || "").slice(0, 60),
    };
  }
  return null;
}

exports.handler = async (event) => {
  if (event.httpMethod !== "GET") return json(405, { error: "GET only" });
  if (!KEY) return json(503, { error: "not configured" });

  const ip = (event.headers["x-nf-client-connection-ip"] || event.headers["x-forwarded-for"] || "x").split(",")[0].trim();
  const now = Date.now();
  const recent = (hits.get(ip) || []).filter((t) => now - t < 60000);
  if (recent.length >= 10) return json(429, { error: "slow down" });
  recent.push(now); hits.set(ip, recent); if (hits.size > 5000) hits.clear();

  const q = event.queryStringParameters || {};
  const code = String(q.n || "").replace(/\s+/g, "").toUpperCase();
  const date = String(q.d || "");
  if (!/^[A-Z0-9]{2}\d{1,4}$/.test(code)) return json(400, { error: "bad flight number" });
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return json(400, { error: "bad date" });
  const t = Date.parse(date + "T00:00:00Z");
  if (!(t >= now - 2 * 86400000 && t <= now + 400 * 86400000)) return json(400, { error: "date out of range" });

  const ck = code + "|" + date;
  const hit = cache.get(ck);
  if (hit && now - hit.t < 6 * 3600000) return hit.v ? json(200, hit.v, { "Cache-Control": "public, max-age=3600" }) : json(404, { error: "not found" });

  try {
    const v = await lookup(code, date);
    cache.set(ck, { t: now, v }); if (cache.size > 500) cache.clear();
    return v ? json(200, v, { "Cache-Control": "public, max-age=3600" }) : json(404, { error: "not found" });
  } catch (e) {
    return e && e.rate ? json(429, { error: "slow down" }) : json(502, { error: "flight service failed" });
  }
};
