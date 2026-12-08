// 3-day weather forecast for a mountain, from WeatherAPI.com.
// Set WEATHER_API_KEY in Netlify: Site configuration > Environment variables. The key never goes in the page code.
// Without it this returns 503 and the mountain page simply hides the forecast.
const KEY = process.env.WEATHER_API_KEY;
const hits = new Map();
const cache = new Map();

const json = (code, obj, extra) => ({
  statusCode: code,
  headers: Object.assign({ "Content-Type": "application/json" }, extra || {}),
  body: JSON.stringify(obj),
});
const num = (v) => (typeof v === "number" && isFinite(v) ? Math.round(v * 10) / 10 : null);

exports.handler = async (event) => {
  if (!KEY) return json(503, { error: "not configured" });
  if (event.httpMethod !== "GET") return json(405, { error: "bad method" });
  const q = event.queryStringParameters || {};
  const lat = Number(q.lat), lon = Number(q.lon);
  if (!(lat >= -90 && lat <= 90) || !(lon >= -180 && lon <= 180) || q.lat === "" || q.lon === "") return json(400, { error: "bad place" });
  const loc = lat.toFixed(2) + "," + lon.toFixed(2); // rounded: fewer distinct cache keys

  const ip = (event.headers["x-nf-client-connection-ip"] || event.headers["x-forwarded-for"] || "x").split(",")[0].trim();
  const now = Date.now();
  const recent = (hits.get(ip) || []).filter((t) => now - t < 60000);
  if (recent.length >= 20) return json(429, { error: "slow down" });
  recent.push(now); hits.set(ip, recent); if (hits.size > 5000) hits.clear();

  const c = cache.get(loc);
  if (c && now - c.t < 1800000) return json(200, c.d, { "Cache-Control": "public, max-age=900" });
  try {
    const url = "https://api.weatherapi.com/v1/forecast.json?key=" + encodeURIComponent(KEY) + "&q=" + encodeURIComponent(loc) + "&days=3&aqi=no&alerts=no";
    const r = await fetch(url, { headers: { Accept: "application/json" } });
    if (!r.ok) return json(502, { error: "weather service said " + r.status });
    const j = await r.json();
    const cur = j.current || {};
    const days = ((j.forecast && j.forecast.forecastday) || []).map((x) => {
      const d = x.day || {};
      return {
        date: x.date,
        hi: num(d.maxtemp_f), lo: num(d.mintemp_f),
        txt: String((d.condition && d.condition.text) || "").slice(0, 40),
        snow: num(d.totalsnow_cm), // centimeters
        chance: num(d.daily_chance_of_snow),
        wind: num(d.maxwind_mph),
      };
    });
    if (!days.length) return json(502, { error: "no forecast" });
    const out = { now: { f: num(cur.temp_f), txt: String((cur.condition && cur.condition.text) || "").slice(0, 40), wind: num(cur.wind_mph) }, days };
    cache.set(loc, { t: now, d: out }); if (cache.size > 2000) cache.clear();
    return json(200, out, { "Cache-Control": "public, max-age=900" });
  } catch (e) {
    return json(502, { error: "weather lookup failed" });
  }
};
