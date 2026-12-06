# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

BetterSkierThanYou: a ski-trip cost planner with a penguin mascot, Pip. It is a static site (no build step, no package.json, no tests, no linter) plus two Netlify functions. It was split out of a single 1.3 MB `index.html`, and the original is the first git commit.

## Commands

- Run locally: `python3 -m http.server 8000` in the repo root, then open http://localhost:8000. Opening `index.html` directly also works, but `/.netlify/functions/*` (Pip chat, ratings) will not.
- Deploy: Netlify serves the repo root and builds `netlify/functions/` (see `netlify.toml`). The functions need env vars: `GEMINI_API_KEY` or `ANTHROPIC_API_KEY` (Pip), `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN` (ratings).
- Node is not installed on this machine, so use `python3` for scripts. Use `python3 -I` when it reads files from the project.

## Architecture

**Plain scripts sharing globals, not modules.** `index.html` loads 46 `<script src>` tags in a fixed order: `js/0-data/`, `1-foundation/`, `2-original-features/`, `3-upgrades/`, then `4-start/` last. Folders group files by purpose and the number prefix on each file is the load order. `FILE-GUIDE.md` lists every file in plain English (the user is not a programmer, so keep it up to date when adding, renaming or removing files, and write descriptions in plain language). All files share one global scope, so a function in `31-where-can-i-go-upgrade.js` can call one defined in `27-trip-step-1-and-city-autocomplete.js`. Load order matters:
- A function declaration is only available once its file has loaded. Cross-file calls must happen at call time, never at the top level of an earlier file. This is why the app start (`go("home")`) lives in `4-start/99-start-the-app.js` and not in `23-setup-on-load.js`.
- New files must be added to `index.html` in the right position. Moving a file can break startup without any visible error.

**Layered overrides.** The code grew in layers: `2-original-features/` is the first version of each page, and `3-upgrades/` holds later files that redefine or wrap that behavior, so look in `3-upgrades/` first. Wrapping looks like `(function(o){go=function(v,sub){o(v,sub);…}})(go)`, and `RES.book=function(){var h=o();…}`. Before editing a function, grep for every place it is reassigned (`grep -n "fname=" js/*.js`). The version that matters is the last one loaded, and editing an earlier definition often changes nothing. Each file starts with a `WHAT THIS FILE DOES` comment.

**State and rendering.** One global state object `S` (trip, passes, season, view) is persisted to `localStorage` through the `LS` helper, with keys prefixed `bsty-`. Views are HTML strings built in JS and assigned with `innerHTML`; `go(view, sub)` is the router. All user or data text interpolated into those strings must go through `esc()`. Event handling is delegated through `data-*` attributes (`data-nav`, `data-ask`, `data-gosub`, …) wired in `19-button-clicks.js` and `29-button-clicks-2.js`, not per-element listeners.

**Data.** Mountain data is a compact string list `MT` in `js/1-foundation/02-mountains-and-pass-rules.js`, parsed into objects and extended with `MT.concat(...)`. Small fix-ups run right after it (renames, pass overrides), so keep that order. The large tables are `js/0-data/map-shapes.js` (`MAPD`), `places.js` (`PLC`, ZIP and city coordinates), `urls.js` (`RU`, resort URLs) and `mountain-facts.js` (`QF`). Each file is a single `var X=…;` line, so edit with a script, not by hand. Prices are 2026-27 estimates, and the "How we estimate costs" page in `js/3-upgrades/28-about-privacy-contact-pages.js` documents the formulas (online tickets at 80%, midweek at 62%, peak dates at +20%). Keep that page in sync when changing a formula.

**Backend (`netlify/functions/`).**
- `pip.js` answers Pip's questions. It uses Gemini if `GEMINI_API_KEY` is set, otherwise Claude, with a per-IP limit that resets on cold start. The Pip persona and style rules are the `RULES` string, and the client side is in `js/2-original-features/21-pip-chat.js`.
- `rate.js` stores mountain ratings in Upstash Redis. It validates the mountain name against `mtnames.json`, which must contain every mountain name in `MT`. Add new mountains there too.
- `lodging.js` returns live hotel prices near a mountain (Amadeus, env `AMADEUS_CLIENT_ID`/`AMADEUS_CLIENT_SECRET`) and optional photos (Google Places, env `GOOGLE_PLACES_API_KEY`). Amadeus' free self-service API was shut down in July 2026, so it needs working enterprise credentials; the provider call is isolated in `searchHotels()` so it can be swapped. The page side is in `js/3-upgrades/37-lodging-explorer.js` and falls back to estimates and search links on any error. Airbnb has no public API, so there are no Airbnb listings.
- External calls from the browser go to Open-Meteo (snowfall) and these functions. Booking and ticket links are plain outbound links, with an empty affiliate template hook in `js/2-original-features/18-book-your-trip-links.js`.

**Reservations and remembered choices.** In the cost breakdown, rows for lodging and flights have entry boxes (`resRowHTML` in `js/3-upgrades/42-booked-reservations.js`, called from the row renderer in file 27). What you type lives in `S.trip.rs` (lodging total in USD for the whole stay, a "there" and a "back" flight each with airline code, 1 to 4 digit flight number and takeoff time (`tm`, typed by the user: there is no flight-schedule lookup), one `fc` = cost of ONE person's flights both ways, an `fe` flag (default on) meaning "count everyone on the same flight", and optional name and links), tagged with the mountain it belongs to. `tsettings(m).bk` hands it to `tcalc`, where a lodging total replaces the estimate (divided by people, or by sharers in solo mode) and `fc` replaces the fare per traveler (rental car and shuttle stay estimates). `tcalc` returns `fl:{per,all,n}`; with `fe` off the group-level views (cost breakdown "Whole group", trip board "Group") show $0 for flights via `bdCut`, while per-person views always include `fc`. The trip board has an Individual/Group toggle (`S.bdv`, `bdView`, `bdVal`, `bdTot`, `bdToggle`). There is no paid or booked flag for these on purpose. The old tick-and-amount boxes on the Book it page still work for other items (`bkPlan` computes estimates with `bk:null` so booked-vs-estimate compares against the original estimate) but lodging and flights show a pointer to the cost breakdown instead. Typing saves at once and the page refreshes after about 0.9 s idle (`rsSched`, which restores focus). The share link carries it as `&k=BK2-…` (base64 JSON) and a shared board holds it in `S.shareRs`. Everything typed or read from a link goes through `okAmt`, `okText`, `okNo`, `okAl`, `okUrl` (http/https only), so keep using them. `SITE` in `08-save-and-share-trip.js` is the hard-coded domain used in share links.

`js/3-upgrades/43-remember-choices.js` saves the whole trip (`S.trip`, step, page, pass picker state) to `localStorage` key `bsty-session-v1` after clicks or typing, and `99-start-the-app.js` restores it before the first page draw, reopening the last page if it was under 12 hours ago. `loadLink()` must run after that, at the end of `99`, so a shared link wins over saved choices. Do not call `loadLink()` from earlier files: `go("home")` would then overwrite the shared page.

Day passes (Epic Day, Ikon Session) in `40-pass-picker-in-cost-breakdown.js` let you type the real price per person, both before adding (`S.cpc`) and on an entry already added (`data-oc`).

## Testing a change

There is no test suite. To check for load-time errors, serve the folder over http (not `file://`, which hides error messages as "Script error.") and inspect the console in Safari (Develop menu). An error in one script file does not stop the others from loading, so one broken file can leave the app half working. Commit after each working step so changes can be reverted.
