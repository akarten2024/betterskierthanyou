# BetterSkierThanYou

Ski trip cost planner with a mascot (Pip). Static site plus two Netlify functions.

## Layout
    index.html          page markup only
    css/styles.css      all styles
    js/NN-*.js          app code, loaded in numeric order (plain scripts, shared globals)
    js/data-*.js        large data tables (map paths, place coordinates, resort URLs, quick facts)
    js/99-start.js      starts the app; must load last
    images/             photos used on the home page
    netlify/functions/  backend: pip.js (AI chat), rate.js (ratings), mtnames.json

## Run locally

Serve the folder over http (opening index.html directly also works, but the functions will not):

    python3 -m http.server 8000

## Environment variables (Netlify > Site configuration > Environment variables)

- `GEMINI_API_KEY` or `ANTHROPIC_API_KEY` for Pip
- `SERPAPI_KEY` (Google Flights: flight times and prices) and/or `AMADEUS_CLIENT_ID` + `AMADEUS_CLIENT_SECRET` for live flight prices (either one works, both give more results; `AMADEUS_HOST=https://api.amadeus.com` for real fares)
- `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN` for ratings

Never put keys in the code.

## Notes

The JS files share globals and the load order in index.html matters. Next step is converting them to ES modules.
