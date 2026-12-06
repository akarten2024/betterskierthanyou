// Short share links. POST {b, k} stores a trip and returns a short id; GET ?id=... returns it.
// The link people send is then SITE#s=<id> instead of a long code. Uses the same Upstash Redis database as rate.js
// (env UPSTASH_REDIS_REST_URL and UPSTASH_REDIS_REST_TOKEN). If they are missing it answers 503 and the page falls back to the long link.
const crypto = require("crypto");
const URL_ = process.env.UPSTASH_REDIS_REST_URL;
const TOKEN = process.env.UPSTASH_REDIS_REST_TOKEN;
const writes = new Map();
const KEEP_SECONDS = 60 * 60 * 24 * 365; // a link keeps working for a year after it was last created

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

// only the two code shapes the site makes are accepted, and only base64 characters, so nothing else can be stored
const B_RE = /^SKI[234]-[A-Za-z0-9+\/=]{8,700}$/;
const K_RE = /^BK2-[A-Za-z0-9+\/=]{8,1800}$/;
const ID_RE = /^[A-Za-z0-9_-]{6,16}$/;

exports.handler = async (event) => {
  if (!URL_ || !TOKEN) return json(503, { error: "not configured" });
  try {
    if (event.httpMethod === "GET") {
      const id = String((event.queryStringParameters || {}).id || "");
      if (!ID_RE.test(id)) return json(400, { error: "bad id" });
      const [v] = await redis([["GET", "sh:" + id]]);
      if (!v) return json(404, { error: "not found" });
      let o;
      try { o = JSON.parse(v); } catch (e) { return json(404, { error: "not found" }); }
      return json(200, { b: o.b, k: o.k || "" }, { "Cache-Control": "public, max-age=300" });
    }
    if (event.httpMethod !== "POST") return json(405, { error: "bad method" });

    const ip = (event.headers["x-nf-client-connection-ip"] || event.headers["x-forwarded-for"] || "x").split(",")[0].trim();
    const now = Date.now();
    const recent = (writes.get(ip) || []).filter((t) => now - t < 60000);
    if (recent.length >= 15) return json(429, { error: "slow down" });
    recent.push(now); writes.set(ip, recent); if (writes.size > 5000) writes.clear();

    if ((event.body || "").length > 3000) return json(413, { error: "too big" });
    let b;
    try { b = JSON.parse(event.body || "{}"); } catch (e) { return json(400, { error: "bad json" }); }
    const bc = typeof b.b === "string" ? b.b : "", kc = typeof b.k === "string" ? b.k : "";
    if (!B_RE.test(bc) || (kc && !K_RE.test(kc))) return json(400, { error: "bad trip" });

    const value = JSON.stringify({ b: bc, k: kc });
    // the id comes from the content, so sending the same trip twice gives the same short link
    const id = crypto.createHash("sha256").update(value).digest("base64").replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "").slice(0, 8);
    const [cur] = await redis([["GET", "sh:" + id]]);
    if (cur && cur !== value) return json(409, { error: "try again" });
    await redis([["SET", "sh:" + id, value, "EX", String(KEEP_SECONDS)]]);
    return json(200, { id });
  } catch (e) {
    return json(502, { error: "storage problem" });
  }
};
