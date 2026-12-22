"""Match OpenSkiMap ski areas to the site's mountains and write js/0-data/run-difficulty.js.

Run (from the ski-site folder):
  curl -sS --compressed -o /tmp/ski_areas.geojson https://tiles.openskimap.org/geojson/ski_areas.geojson
  osascript -l JavaScript tools/mountain-list.js > /tmp/mt.json
  python3 -I tools/match-openskimap.py /tmp/mt.json /tmp/ski_areas.geojson

Data: OpenSkiMap.org, from OpenStreetMap (c) OpenStreetMap contributors, Open Database License (ODbL).
"""
import json, re, sys, unicodedata
from difflib import SequenceMatcher

mts = json.load(open(sys.argv[1]))
feats = json.load(open(sys.argv[2]))["features"]
OUT = sys.argv[3] if len(sys.argv) > 3 and sys.argv[3] != "-" else "js/0-data/run-difficulty.js"

STOP = {"ski", "area", "resort", "resorts", "mountain", "mountains", "mtn", "mt", "mount", "the", "and", "of", "at",
        "station", "skigebiet", "domaine", "skiable", "les", "la", "le", "de", "di", "del", "ski-area", "hill", "valley",
        "basin", "bowl", "snow", "peak", "lodge", "club", "center", "centre", "park", "winter", "sports", "mont", "monte"}

def plain(s):
    s = unicodedata.normalize("NFKD", s or "").encode("ascii", "ignore").decode().lower()
    return re.sub(r"[^a-z0-9]+", " ", s).strip()

def toks(s):
    t = {t for t in plain(s).split() if t not in STOP and len(t) > 1}
    # a name made only of common words ("Winter Park", "Snow Valley") keeps them all
    return t or {t for t in plain(s).split() if len(t) > 1}

def names_of(m):
    n = m["n"]
    out = [n]
    base = re.sub(r"\s*\(.*?\)", "", n)
    out.append(base)
    for part in re.split(r"\s+-\s+|/", base):
        if len(plain(part)) >= 4:
            out.append(part)
    return list(dict.fromkeys(out))

def place(f):
    p = f["properties"].get("places") or []
    cs, rs = set(), set()
    for x in p:
        loc = (x.get("localized") or {}).get("en") or {}
        if loc.get("country"): cs.add(plain(loc["country"]))
        if loc.get("region"): rs.add(plain(loc["region"]))
    return cs, rs

def dh(f):
    st = (f["properties"].get("statistics") or {}).get("runs", {}).get("byActivity", {}).get("downhill", {}).get("byDifficulty", {})
    return {k: v.get("lengthInKm", 0) or 0 for k, v in st.items()}

CN = {"united states": "united states", "south korea": "south korea", "czech republic": "czechia"}
cands = []
for f in feats:
    pr = f["properties"]
    if "downhill" not in (pr.get("activities") or []) or not pr.get("name"):
        continue
    d = dh(f)
    if sum(d.values()) < 0.3:
        continue
    cs, rs = place(f)
    cands.append((f, plain(pr["name"]), toks(pr["name"]), cs, rs, d))

def score(m, c):
    f, pn, pt, cs, rs, d = c
    best = 0
    for nm in names_of(m):
        a, at = plain(nm), toks(nm)
        if not a: continue
        if a == pn or a.replace(" ", "") == pn.replace(" ", ""): s = 1.0
        else:
            r = SequenceMatcher(None, a, pn).ratio()
            j = len(at & pt) / max(1, len(at | pt)) if at and pt else 0
            # spelling alone isn't enough ("Mont Pits" vs "Mont Apic"): the names must share a real word
            s = max(r * 0.9 if (at & pt) else 0, j)
            # all our name's words are in theirs ("Fernie" in "Fernie Alpine Resort"), or theirs in ours when theirs has
            # at least two words ("Lost Trail"), so one shared word like "Bear" doesn't count
            if at and pt and (at <= pt or (pt <= at and len(pt) >= 2)): s = max(s, 0.8)
        best = max(best, s)
    if plain(m.get("sn", "")) in rs or plain(m.get("s", "")) in rs:
        best += 0.08
    return best

# matches checked by hand and found wrong
SKIP = set()
res, report = {}, []
for m in mts:
    c = plain(CN.get(m["c"].lower(), m["c"]))
    pool = [x for x in cands if not x[3] or c in x[3] or (c == "czechia" and "czech republic" in x[3])]
    # in the US and Canada the state or province has to agree ("Big Bear" in California, not Pennsylvania)
    if m["c"] in ("United States", "Canada"):
        reg = {plain(m.get("sn", "")), plain(m.get("s", ""))}
        pool = [x for x in pool if not x[4] or x[4] & reg]
    ranked = sorted(((score(m, x), x) for x in pool), key=lambda t: -t[0])
    if not ranked:
        report.append((m["n"], 0, "-")); continue
    s, x = ranked[0]
    # several areas match about as well ("Sun Valley - Dollar Mountain", "Sun Valley - Bald Mountain"): take the biggest
    close = [t for t in ranked if t[0] >= s - 0.03]
    s, x = max(close, key=lambda t: sum(t[1][5].values()))
    if m["n"] in SKIP:
        report.append((m["n"], round(s, 2), x[0]["properties"]["name"] + " [skipped by hand]")); continue
    # the region has to agree for big countries, so "Big Sky" in Montana doesn't match one in another state
    region_ok = (not x[4]) or plain(m.get("sn", "")) in x[4] or plain(m.get("s", "")) in x[4] or m["c"] not in ("United States", "Canada")
    if s < 0.78 or not region_ok:
        report.append((m["n"], round(s, 2), x[0]["properties"]["name"] + " [no]")); continue
    f, pn, pt, cs, rs, d = x
    tot = sum(d.values())
    conv = f["properties"].get("runConvention") or ""
    easy = d.get("novice", 0) + d.get("easy", 0)
    inter = d.get("intermediate", 0)
    adv = d.get("advanced", 0) + d.get("expert", 0) + d.get("extreme", 0) + d.get("freeride", 0)
    known = easy + inter + adv
    if known < 0.5 * tot or known < 0.3:
        report.append((m["n"], round(s, 2), f["properties"]["name"] + " [few graded runs]")); continue
    lifts = sum(v.get("count", 0) for v in ((f["properties"].get("statistics") or {}).get("lifts", {}).get("byType", {}) or {}).values())
    # in Europe and Japan green and blue are both "easy"; in North America only green
    if conv == "north_america":
        beg = d.get("novice", 0) + d.get("easy", 0)
    else:
        beg = d.get("novice", 0) + d.get("easy", 0)
    res[m["n"]] = [round(tot, 1), round(100 * easy / known), round(100 * inter / known), round(100 * adv / known),
                   {"north_america": "na", "europe": "eu", "japan": "jp"}.get(conv, conv[:2]), lifts, f["properties"]["id"][:12]]
    report.append((m["n"], round(s, 2), f["properties"]["name"]))

with open(OUT, "w") as o:
    o.write("/* WHAT THIS FILE DOES: Run difficulty for each mountain, from OpenSkiMap.org (OpenStreetMap data, (c) OpenStreetMap\n"
            "   contributors, ODbL). Made by tools/match-openskimap.py, so don't edit by hand. Each mountain:\n"
            "   [km of downhill runs, % easy, % intermediate, % advanced, color convention (na = North America, where easy\n"
            "   is green; eu/jp, where easy is green and blue), lift count, OpenSkiMap id start] */\n")
    o.write("var RD=" + json.dumps(res, separators=(",", ":"), ensure_ascii=False) + ";\n")
print("matched", len(res), "of", len(mts))
if len(sys.argv) > 4:
    json.dump(report, open(sys.argv[4], "w"), ensure_ascii=False, indent=0)
