// Visitor ratings for mountains. Stores totals in an Upstash Redis database over its REST API.
// Set UPSTASH_REDIS_REST_URL and UPSTASH_REDIS_REST_TOKEN in Netlify: Site configuration > Environment variables.
const NAMES = new Set(require("./mtnames.json"));
const URL_ = process.env.UPSTASH_REDIS_REST_URL;
const TOKEN = process.env.UPSTASH_REDIS_REST_TOKEN;
const writes = new Map();

const json = (code, obj, extra) => ({ statusCode: code, headers: Object.assign({ "Content-Type": "application/json" }, extra || {}), body: JSON.stringify(obj) });

async function redis(cmds) {
  const r = await fetch(URL_.replace(/\/$/, "") + "/pipeline", {
    method: "POST",
    headers: { Authorization: "Bearer " + TOKEN, "Content-Type": "application/json" },
    body: JSON.stringify(cmds),
  });
  if (!r.ok) throw new Error("redis " + r.status);
  return (await r.json()).map((x) => x.result);
}
function toMap(flat) {
  const o = {};
  for (let i = 0; i + 1 < (flat || []).length; i += 2) o[flat[i]] = Number(flat[i + 1]) || 0;
  return o;
}

exports.handler = async (event) => {
  if (!URL_ || !TOKEN) return json(503, { error: "not configured" });
  try {
    if (event.httpMethod === "GET") {
      const [s, c, v] = await redis([["HGETALL", "rt:sum"], ["HGETALL", "rt:cnt"], ["HGETALL", "rt:sav"]]);
      const S = toMap(s), C = toMap(c), V = toMap(v), out = {};
      new Set([...Object.keys(S), ...Object.keys(C), ...Object.keys(V)]).forEach((k) => { out[k] = [S[k] || 0, C[k] || 0, V[k] || 0]; });
      return json(200, out, { "Cache-Control": "public, max-age=120" });
    }
    if (event.httpMethod !== "POST") return json(405, { error: "bad method" });

    const ip = (event.headers["x-nf-client-connection-ip"] || event.headers["x-forwarded-for"] || "x").split(",")[0].trim();
    const now = Date.now();
    const recent = (writes.get(ip) || []).filter((t) => now - t < 60000);
    if (recent.length >= 20) return json(429, { error: "slow down" });
    recent.push(now); writes.set(ip, recent); if (writes.size > 5000) writes.clear();

    let b;
    try { b = JSON.parse(event.body || "{}"); } catch (e) { return json(400, { error: "bad json" }); }
    const m = typeof b.m === "string" ? b.m : "";
    if (!NAMES.has(m)) return json(400, { error: "unknown mountain" });

    if (b.stars !== undefined) {
      const st = Math.round(Number(b.stars));
      if (!(st >= 1 && st <= 5)) return json(400, { error: "stars 1 to 5" });
      const key = "rl:" + ip + ":" + m;
      const [ok] = await redis([["SET", key, "1", "NX", "EX", "86400"]]);
      if (ok !== "OK") return json(429, { error: "already rated" });
      await redis([["HINCRBY", "rt:sum", m, st], ["HINCRBY", "rt:cnt", m, 1]]);
      return json(200, { ok: true });
    }
    if (b.save === 1 || b.save === -1) {
      const [n] = await redis([["HINCRBY", "rt:sav", m, b.save]]);
      if (n < 0) await redis([["HSET", "rt:sav", m, 0]]);
      return json(200, { ok: true });
    }
    return json(400, { error: "nothing to do" });
  } catch (e) {
    return json(502, { error: "storage failed" });
  }
};
