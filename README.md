# BetterSkierThanYou

Ski trip cost planner with a mascot (Pip). Static site plus two Netlify functions.

## Layout

    index.html          page markup only
    css/styles.css      all styles
    js/0-data/          big data tables
    js/1-foundation/    helpers, mountain list, cost math
    js/2-original-features/  first version of each page
    js/3-upgrades/      newer versions that take over
    js/4-start/         starts the app; must load last
    images/             photos used on the home page
    netlify/functions/  backend: pip.js (AI chat), rate.js (ratings), mtnames.json

See FILE-GUIDE.md for every file in plain English.

## Run locally

Serve the folder over http (opening index.html directly also works, but the functions will not):

    python3 -m http.server 8000

## Environment variables (Netlify > Site configuration > Environment variables)

- `GEMINI_API_KEY` or `ANTHROPIC_API_KEY` for Pip
- `AMADEUS_CLIENT_ID`, `AMADEUS_CLIENT_SECRET` for live hotel prices (optional `AMADEUS_HOST`); `GOOGLE_PLACES_API_KEY` for hotel photos
- `FLIGHT_API_KEY` for automatic takeoff and landing times (AeroDataBox via API.market; optional `FLIGHT_API_BASE`, `FLIGHT_API_KEY_HEADER`, `FLIGHT_API_HOST` for RapidAPI)
- `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN` for ratings

Never put keys in the code.

## Notes

The JS files share globals and the load order in index.html matters. Next step is converting them to ES modules.
