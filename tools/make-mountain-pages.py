"""WHAT THIS FILE DOES: Makes one plain web page per mountain (mountains/<name>/index.html), a list of all of them
(mountains/index.html) and sitemap.xml, so Google can find each mountain. Each page links into the planner with
#mtn=<name>, which opens that mountain's page in the app (js/4-start/99-start-the-app.js).
Run it again whenever mountains are added or prices change (from the ski-site folder, on a Mac):
    osascript -l JavaScript tools/mountain-list.js > /tmp/mt.json && python3 tools/make-mountain-pages.py /tmp/mt.json
"""
import json, re, sys, os, unicodedata, html, datetime
from urllib.parse import quote

SITE = "https://skitripkit.com"
here = os.path.dirname(os.path.abspath(__file__)); root = os.path.dirname(here)
data = json.load(open(sys.argv[1]))
PASS = {"E": "Epic Pass", "I": "Ikon Pass"}

def slug(n):
    n = unicodedata.normalize("NFKD", n).encode("ascii", "ignore").decode().lower()
    return re.sub(r"[^a-z0-9]+", "-", n).strip("-")
def e(s): return html.escape(str(s), quote=True)
def where(m): return m["sn"] + (", " + m["c"] if m["c"] and m["c"] != "United States" else "")

HEAD = """<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{title}</title><meta name="description" content="{desc}"><link rel="canonical" href="{url}">
<meta property="og:type" content="website"><meta property="og:site_name" content="Ski Trip Kit"><meta property="og:title" content="{title}">
<meta property="og:description" content="{desc}"><meta property="og:url" content="{url}"><meta property="og:image" content="{site}/images/link-preview.png">
<meta name="twitter:card" content="summary_large_image"><link rel="icon" href="/images/icon-512.png">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Geist:wght@400..900&display=swap" rel="stylesheet"><link rel="stylesheet" href="/css/mountain-pages.css">
</head><body><header><a class="logo" href="/">Ski Trip Kit</a><nav><a href="/mountains/">All mountains</a><a class="go" href="/">Plan a trip</a></nav></header><main>
"""
FOOT = """</main><footer><p>Prices are estimates from published window rates; confirm on the mountain's own site before you buy. Epic and Ikon are trademarks of their owners.</p><p><a href="/">Ski Trip Kit</a> · <a href="/#about">About</a> · <a href="/#privacy">Privacy</a></p></footer></body></html>
"""

def page(m):
    n, w = m["n"], where(m)
    url = SITE + "/mountains/" + slug(n) + "/"
    p = PASS.get(m["p"])
    title = f"{n} ski trip cost and planner | Ski Trip Kit"
    desc = f"Plan a ski trip to {n} in {w}: lift tickets from about ${m['d']} a day, {'on the ' + p if p else 'not on Epic or Ikon'}, plus lodging, flights or gas, split for your group."
    near = [x for x in data if x["s"] == m["s"] and x["c"] == m["c"] and x["n"] != n][:8]
    app = "/#mtn=" + quote(n)
    h = HEAD.format(title=e(title), desc=e(desc), url=e(url), site=SITE)
    h += f'<p class="crumb"><a href="/mountains/">Mountains</a> / {e(w)}</p><h1>Plan a ski trip to {e(n)}</h1>'
    h += f'<p class="lede">See what a trip to {e(n)} costs for your whole group: lift tickets, lodging, flights or gas, rentals and food, with each person\'s share.</p>'
    h += f'<p><a class="btn" href="{e(app)}">See the full trip cost</a></p><dl class="facts">'
    h += f'<div><dt>Where</dt><dd>{e(w)}</dd></div>'
    h += f'<div><dt>Day lift ticket</dt><dd>About ${m["d"]} at the window</dd></div>'
    h += f'<div><dt>Season pass</dt><dd>{e(p) if p else "Not on Epic or Ikon"}</dd></div></dl>'
    if near:
        h += f'<h2>Other mountains in {e(m["sn"])}</h2><ul class="near">' + "".join(f'<li><a href="/mountains/{slug(x["n"])}/">{e(x["n"])}</a></li>' for x in near) + "</ul>"
    return h + FOOT

os.makedirs(os.path.join(root, "mountains"), exist_ok=True)
for m in data:
    d = os.path.join(root, "mountains", slug(m["n"])); os.makedirs(d, exist_ok=True)
    open(os.path.join(d, "index.html"), "w").write(page(m))

# the list of every mountain, grouped by country and state
groups = {}
for m in data: groups.setdefault(m["c"] or "United States", {}).setdefault(m["sn"], []).append(m)
order = sorted(groups, key=lambda c: (c != "United States", c != "Canada", c))
h = HEAD.format(title="Ski mountains: plan and price a trip | Ski Trip Kit", desc=f"{len(data)} ski mountains in the US, Canada and beyond. Pick one to see lift ticket prices, its season pass and the full cost of a trip.", url=SITE + "/mountains/", site=SITE)
h += f'<h1>Ski mountains</h1><p class="lede">{len(data)} mountains. Pick one to see what a trip there costs.</p>'
for c in order:
    h += f"<h2>{e(c)}</h2>"
    for s in sorted(groups[c]):
        h += f'<h3>{e(s)}</h3><ul class="near">' + "".join(f'<li><a href="/mountains/{slug(x["n"])}/">{e(x["n"])}</a></li>' for x in sorted(groups[c][s], key=lambda x: x["n"])) + "</ul>"
open(os.path.join(root, "mountains", "index.html"), "w").write(h + FOOT)

today = datetime.date.today().isoformat()
urls = [SITE + "/", SITE + "/mountains/"] + [SITE + "/mountains/" + slug(m["n"]) + "/" for m in data]
open(os.path.join(root, "sitemap.xml"), "w").write('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + "".join(f"<url><loc>{u}</loc><lastmod>{today}</lastmod></url>\n" for u in urls) + "</urlset>\n")
print(len(data), "mountain pages written")
