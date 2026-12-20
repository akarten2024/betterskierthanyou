// Gives the browser the two PUBLIC Supabase settings it needs for Google sign-in and saving trips to an account
// (used by js/3-upgrades/63-accounts.js). Set them in Netlify: Site configuration > Environment variables:
//   SUPABASE_URL       e.g. https://abcdefgh.supabase.co
//   SUPABASE_ANON_KEY  the "anon public" (or "publishable") key. Never the service_role / secret key.
// These are safe to show in a browser: the database only lets each signed-in person read and write their own row.
exports.handler = async () => {
  const url = (process.env.SUPABASE_URL || "").trim();
  const key = (process.env.SUPABASE_ANON_KEY || process.env.SUPABASE_PUBLISHABLE_KEY || "").trim();
  const head = { "Content-Type": "application/json", "Cache-Control": "public, max-age=300" };
  // Refuse a secret key pasted by mistake, so it is never sent to browsers. Old-style keys are tokens with a role inside.
  let role = "";
  try { const m = key.split("."); if (m.length === 3) role = JSON.parse(Buffer.from(m[1], "base64url").toString()).role || ""; } catch (e) {}
  if (role && role !== "anon") { console.log("auth-config: SUPABASE_ANON_KEY is not the anon key"); return { statusCode: 503, headers: head, body: JSON.stringify({ error: "wrong key" }) }; }
  if (!/^https:\/\/[a-z0-9-]+\.supabase\.co$/.test(url.replace(/\/+$/, "")) || !key || /service_role|sb_secret_/.test(key)) {
    return { statusCode: 503, headers: head, body: JSON.stringify({ error: "not configured" }) };
  }
  // The Google sign-in Client ID is public (it is in every Google sign-in link). GOOGLE_CLIENT_ID in Netlify overrides it.
  const gid = (process.env.GOOGLE_CLIENT_ID || "648165302155-8eml07cf5tuejpjqo5nluaoa603ura5c.apps.googleusercontent.com").trim();
  return { statusCode: 200, headers: head, body: JSON.stringify({ url: url.replace(/\/+$/, ""), key, gid }) };
};
