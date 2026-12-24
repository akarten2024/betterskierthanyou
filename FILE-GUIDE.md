# File guide (plain English)

Open `index.html` in a browser to see the site. It loads every file below in the order listed. **Order matters**, so please don't reorder the `<script>` lines in `index.html`.

## Top level

| File or folder | What it is |
|---|---|
| `index.html` | The page skeleton: header, footer, and the list of files to load. |
| `css/styles.css` | How everything looks: colors, fonts, spacing, phone layout. |
| `css/design.css` | The base look of the site, now restyled on top by trail-sign.css (loads after styles.css and wins over it): colors, the font (Geist, the same one Hipcamp uses), the header, the home page with its lift-ticket search, buttons, the footer, and the see-through white panels every page sits on so its words stay readable over the photo. Change colors and fonts here first. |
| `css/motion.css` | All the small animations in one place: pages fading in when you switch, planner steps sliding, cost rows and bars arriving, buttons that press in, menus and Pip's chat easing open. Everything turns off if the device is set to reduce motion. |
| `css/trail-sign.css` | **The site's current look ("Trail sign", Dec 2026).** Loads last and wins over everything above. Ideas from what skiers read on the mountain: Barlow Condensed headings and prices (like resort and road signs), Barlow text, snow white background, lake-ink text, trail-sign blue, lift-tower yellow for totals and the main buttons, small sign-like corners. The trip total in the cost breakdown is drawn as a lift ticket (punch hole, perforation, tear-off stub). Delete this file and its line in index.html to go back to the design.css look. |
| `images/` | Photos used on the home page, plus the ski video that plays behind the whole home page: `hero-carve-wide.mp4` (for computers) and `hero-carve-tall.mp4` (a tall crop, for phones), each with a matching `.jpg` still picture shown before the video loads. They are made so jumping to any moment is smooth, which the scroll effect needs. |
| `js/` | All the site's behavior. Explained below. |
| `netlify/functions/` | The 'backend' that runs on Netlify: `pip.js` (Pip's AI answers), `rate.js` (star ratings), `mtnames.json` (the list of valid mountain names). |
| `netlify.toml` | Tells Netlify where the backend files are. |
| `CLAUDE.md` | Notes for Claude about how the project works. |
| `README.md` | Short technical overview. |

## The `js/` folder, in load order

The numbers are the load order. The folders group files by purpose.

**Why 'upgrades' exist:** the site was built in layers. Files in `3-upgrades` loaded later *replace or improve* pages from `2-original-features`. When you want to change a page, look in `3-upgrades` first.

### `0-data/` (information tables, no logic)

| File | What it does |
|---|---|
| `js/0-data/urls.js` | Official ticket-page web address for each resort. |
| `js/0-data/map-shapes.js` | Outlines of states and provinces used to draw the maps. |
| `js/0-data/places.js` | ZIP codes and cities with coordinates, used to measure distance to mountains. |
| `js/0-data/mountain-facts.js` | Quick facts per mountain: acres, vertical drop, lifts, and so on. |
| `js/0-data/run-difficulty.js` | How much of each mountain's runs are easy, intermediate and advanced, plus run length and lift count, for 629 mountains. It comes from OpenSkiMap.org (free OpenStreetMap data) and feeds the Pip rating's "Beginner friendly" score and the Quick facts. Made by `tools/match-openskimap.py`, so don't edit it by hand. |

### `1-foundation/` (tools and core data)

| File | What it does |
|---|---|
| `js/1-foundation/01-basic-helpers.js` | Small tools every other file uses: safe text handling, saving to the browser, the Pip mascot drawing. |
| `js/1-foundation/02-mountains-and-pass-rules.js` | The list of ski mountains (name, state, region, pass, ticket price) and the rules for which pass covers which mountain. |
| `js/1-foundation/03-trip-cost-math.js` | The math: flight distance, peak dates, and the total cost of a trip. Food and parking are not counted (owner's choice). |

### `2-original-features/` (the first version of each page)

| File | What it does |
|---|---|
| `js/2-original-features/04-trip-planner-page.js` | The first version of the Trip planner page (pick mountain, see cost breakdown). |
| `js/2-original-features/06-crowd-levels.js` | Works out how busy a ski day is (quiet to peak) from the weekday, holidays and school breaks. Used by the trip planner and mountain pages. |
| `js/2-original-features/07-map-page.js` | The map of ski areas. |
| `js/2-original-features/08-save-and-share-trip.js` | Saving a trip and sharing it with a group. |
| `js/2-original-features/09-pass-finder-quiz.js` | 'Not sure which pass to get?' quiz. |
| `js/2-original-features/10-my-passes-and-compare.js` | Passes you own. |
| `js/2-original-features/11-rent-or-buy-page.js` | The 'Rent or buy?' gear page. Not used any more: the Gear pages were removed. |
| `js/2-original-features/12-sizing-help.js` | Ski and boot sizing help. Not used any more: the Gear pages were removed. |
| `js/2-original-features/13-my-season-tracker.js` | 'My season' page: log your ski days and see stats. |
| `js/2-original-features/14-free-stuff-list.js` | The list of free stuff and discounts (kids free, beginner deals). |
| `js/2-original-features/15-step-by-step-flow.js` | The Step 1, 2, 3 flow in the trip planner. |
| `js/2-original-features/16-page-switching.js` | Decides which page is shown when you click around (the 'router'), plus the gear quiz. |
| `js/2-original-features/17-free-deals-page.js` | The 'Free stuff and discounts' page. |
| `js/2-original-features/18-book-your-trip-links.js` | 'Book your trip' links to hotels, flights and cars. This is also where affiliate links would go. |
| `js/2-original-features/19-button-clicks.js` | Reacts to clicks and typing across the site (first batch). |
| `js/2-original-features/20-dark-mode.js` | Used to switch light and dark mode. The switch was removed in Dec 2026: the site has one light blue look, and this file only keeps older code working. |
| `js/2-original-features/21-pip-chat.js` | Pip the penguin's chat box. Talks to the Pip function in netlify/functions. |
| `js/2-original-features/22-pip-welcome-tour.js` | The first-visit tour led by Pip. The tour no longer starts on its own. |
| `js/2-original-features/23-setup-on-load.js` | Page setup: saved theme, currency button, starter pass plan. |
| `js/2-original-features/24-home-search-bar.js` | The big search box and stats at the top of the home page. |
| `js/2-original-features/25-mountain-pages.js` | A page for each mountain, plus the popular-mountains grid on the home page. |
| `js/2-original-features/26-passes-page-clicks.js` | Clicks on the passes page. |

### `3-upgrades/` (newer versions that take over)

| File | What it does |
|---|---|
| `js/3-upgrades/27-trip-step-1-and-city-autocomplete.js` | Newer Trip planner Step 1: dates, who is going, city/ZIP autocomplete. Replaces the older version.  Your home airport is always in your own country (a US ZIP never leaves from a small Canadian airport). |
| `js/3-upgrades/28-about-privacy-contact-pages.js` | About, Privacy, Terms of use, Contact and 'How we estimate costs' pages, plus breadcrumbs and Start over. Privacy and Terms each show a "Last updated" date: change it whenever you change those pages. Set `CONTACT_EMAIL` at the top to show an email on the Contact page. |
| `js/3-upgrades/29-button-clicks-2.js` | Reacts to clicks (second batch): group size, kids, and similar. |
| `js/3-upgrades/30-book-it-checklist-and-cost-split.js` | Newer 'Book it' page: checklist, packing, cost split, currency, share link. |
| `js/3-upgrades/31-mountain-tags-and-similar.js` | Terrain tags and mountain sizes, plus the 'Similar mountains' and 'Cheaper nearby' lists on mountain pages. |
| `js/3-upgrades/32-mountain-pages-upgrade.js` | Newer mountain pages: quick facts, cost for your group, getting there, where to stay. |
| `js/3-upgrades/33-trip-summary-board.js` | One-page trip summary you can print or share. |
| `js/3-upgrades/34-top-menu.js` | The top menu bar and its dropdowns. |
| `js/3-upgrades/35-snow-check.js` | 'How much snow fell in the past 7 days?' tool on the home page. |
| `js/3-upgrades/36-pip-snow-bubble.js` | Pip's speech bubble announcing a random resort's snowfall. |
| `js/3-upgrades/37-lodging-explorer.js` | 'Where to stay and what it costs' by lodging type. |
| `js/3-upgrades/38-mountain-ratings.js` | Pip rating and visitor star ratings for each mountain. Talks to the ratings function. |
| `js/3-upgrades/39-booking-next-step-card.js` | 'Next up' card and 'Did you book it?' prompt. |
| `js/3-upgrades/40-pass-picker-in-cost-breakdown.js` | Choose a pass inside the cost breakdown, including Epic/Ikon day passes. |
| `js/3-upgrades/41-phone-bottom-tabs.js` | The tab bar at the bottom on phones. |

### `4-start/` (runs last)

| File | What it does |
|---|---|
| `js/4-start/99-start-the-app.js` | Last file to load. Shows the home page and starts the welcome tour. |


## Live hotel prices and photos (added later)

| File | What it does |
|---|---|
| `netlify/functions/lodging.js` | Looks up real hotels and prices near a mountain (Amadeus) and, if a Google Places key is set, a photo of each hotel. Not on the Airbnb site: Airbnb does not allow this. |
| `js/3-upgrades/46-live-fares.js` | The 'Check live fares' box under Flights on the Book it page. Asks `netlify/functions/fares.js`, which combines Google Flights (SerpApi) and Amadeus prices. Shown for comparison; the cost estimate is not changed. |
| `js/3-upgrades/47-hero-video.js` | Plays the ski video behind the whole home page on a loop by itself (no scrolling needed), and pauses it while you're on another page or the tab is hidden. Darkens it more below the first screen so the sections stay readable, and gives the header a background once you scroll past the first screen. People with "reduce motion" turned on see a still picture. |
| `js/3-upgrades/48-motion.js` | Starts the animations in motion.css at the right moment: slides the next planner step or gear question in from the right side, makes the trip total count to its new number and the cost bars slide to their new length, grows the snowfall bars, and keeps the trip total in view while you scroll the cost breakdown. It never changes a number or a choice. |
| `js/3-upgrades/49-removed-features-and-group-split.js` | Small clean-ups after the site was simplified: old Gear links go to the home page, prices stay in US dollars, the planner's steps are named Trip planner, Cost breakdown and Book it, and for groups the cost breakdown shows how the total splits (shared lodging and gas vs. your own costs). |
| `js/3-upgrades/50-planner-steps-redesign.js` | The trip planner, one question per page: ski destination, dates, group, departure, transportation (drive, fly, or bus or train; flying lets you choose your flight, with rental car and shuttle options beside it), lodging (Airbnb, Vrbo and Expedia links plus boxes for a place you already booked), ski pass, and Misc (beginner extras, gear, lessons). A bar at the top of every question shows the mountain, dates and cost so far. Picking a mountain on the home page skips the first question. The cost breakdown then shows every choice already made; clicking any choice or cost goes back to its question. It also holds the big calendar, the large step tabs, the bus or train price estimate and the Plan a trip menu. |
| `js/3-upgrades/51-book-it-and-trip-board.js` | The Book it page and the trip board. Book it is one page of boxes, one for each thing to book (where you stay, flight, rental car, airport shuttle or bus or train, ski pass). Each box shows what you picked, what it costs and buttons to book it, and Change goes back to that trip planner question; the total cost sits at the bottom. The trip board looks like a comparison chart: a navy band with the mountain's name, then a table with a row for each part of the trip (dates, group, lodging, flight, rental car, shuttle, ski pass) and two columns, Per person and Whole group, with each column's total in its heading and a Total row at the bottom. Things each person pays for themselves show a circled X in the Whole group column. Below it are the packing list, the day-by-day plan, and the share link and QR code. For a group trip, your own board has an Individual / Group switch: Individual shows only what you pay (with your share of lodging and the rental car), Group shows the whole group's shared costs first, then each person's cost. A board someone shared with you always opens on the Group view. |
| `js/3-upgrades/52-destination-map.js` | The map beside "Choose your ski destination". The Country list has an "All countries" choice that shows the world map: hover a country to see how many mountains it has, click it to zoom in. A country's map shows its states, provinces or regions; clicking one narrows the mountain list to that area. |
| `js/3-upgrades/53-trip-fixes.js` | Fixes from the bug list. When flying you choose the airport you fly into (the closest one to the mountain is suggested). You can paste your rental car reservation link and type your flight confirmation number, and your whole flight booking shows together with a link to the airline's manage-my-trip page (the confirmation number stays on this device and is never shared). The Ski pass question offers Window price, Online ahead, or a season or day pass, and you can type what a season pass cost you. For a group, costs are split in two: Whole group is only lodging and the rental car (or gas when you drive), and Per person is what you pay (your flight exactly as you typed it, shuttle, lift tickets or pass, gear and lessons, plus your share of the lodging and rental car: their total divided by the number of people). Snow report links go straight to the mountain's OnTheSnow page. |
| `js/3-upgrades/54-stay22-lodging-map.js` | Adds "See places to stay on a map" to the Lodging step: a Stay22 map of hotels and rentals for your mountain, dates and group. Bookings through it earn a commission once the Stay22 partner ID is filled in at the top of the file. |
| `js/3-upgrades/55-pip-trip-helper.js` | Lets Pip fill in the trip planner from a chat message, shows what was filled in, and adds the "Let me Build a Ski Trip for You" option. |
| `js/3-upgrades/56-pip-guided-trip.js` | Pip's microphone button (talk instead of type; what you say fills the box, then you press Send) and date and group readers. Also holds an older step-by-step trip builder that file 59 no longer starts. |
| `js/3-upgrades/57-flight-number-lookup.js` | Flights search every airport in your city (O'Hare and Midway for Chicago) and every airport near the mountain at once; picking a flight switches "Flying from" and "Flying into" to the airports it uses. Also the "Already booked? Flight number" boxes: type a number like UA 1234 and it fills in the times and airports. |
| `js/3-upgrades/58-flight-trip-types.js` | One way, Round trip or Multi-city buttons above the flights (multi-city has "Add a flight" for more flights, each with its own from, to and date). Each flight has a big Find flights button; the flights open in a popup box in the middle of the screen (a sheet from the bottom on phones), so visitors never leave the site with sorting (nonstop first, price, shortest), Nonstop only and airline filters. Extra multi-city flights show on the Transportation page only. After you pick your first flight, the Flight back list opens by itself. |
| `js/3-upgrades/59-pip-cleaner-chat.js` | A simpler Pip chat: two starters ("Help me build a trip", "What ski pass should I get?"), normal conversation, and after an answer a button that opens the right part of the site (like Compare season passes or Find flights). "Help me build a trip" opens the Trip planner. |
| `js/3-upgrades/60-mountain-updates.js` | The Mountain updates tab: pick one of about 70 mountains to see lifts and trails open (with full lists), new snow, base depth, the week's snow forecast, Pip's picks for the best runs and a trail map (from OpenSkiMap, no key needed; it shows by itself, no tap needed). If a mountain's report is more than 2 days old, its lifts and trails are hidden with a note pointing to the mountain's own site, instead of showing old numbers as today's. |
| `js/3-upgrades/61-trip-activities.js` | The Trip activities tab: four photo tiles (Food and drink, Snow fun and sights, Shopping, Spa and wellness), each with kinds like Restaurants or Hot springs. Lists places near the chosen mountain: picks from the town's Wikivoyage travel guide first (with a short description), then other nearby places from OpenStreetMap, each with address, distance, Website and Directions. Also lets Pip point to this tab and Mountain updates. |
| `js/3-upgrades/62-book-flight-on-airline.js` | On the Book it page's Flight box, adds a "Book on Delta" (or whichever airline) button for each flight you picked. Clicking it opens the airline's own site in a new tab with that exact flight already chosen, ready to pay. If the airline doesn't sell it directly, it opens the cheapest seller. Each flight is booked as a one-way ticket. The buttons go away once a confirmation number is saved. |
| `js/3-upgrades/63-accounts.js` | Accounts. Adds the **Sign in** button at the top. People sign in with Google; their trips, saved plans and booking details are then saved to their account (in Supabase) and come back on any device, and they stay signed in on their next visit. People who don't sign in start fresh on every new visit. The menu also has Sign out and Delete my saved trips. On skitripkit.com it shows Google's own button, so Google's sign-in window names skitripkit.com instead of the long supabase.co address. Setup steps are in `SETUP-ACCOUNTS.md`. |
| `js/3-upgrades/64-road-distance.js` | When you choose to drive, shows the real road distance from your home city or ZIP code to the mountain: miles each way, the round trip, and the driving time. The gas cost uses those road miles. The route comes from `netlify/functions/drive.js` (free OpenStreetMap maps, no key). |
| `js/3-upgrades/65-world-resorts.js` | Makes trips outside the US price properly: gives every region an arrival airport (Japan, the Alps, Australia and more), prices overseas flights as long flights, sets lodging by each country's price level, and opens the Map tab on the picked mountain's country. |
| `js/3-upgrades/66-menu-saved-trips-and-links.js` | Puts the top menu in order (Plan a trip, Mountain updates, Trip activities, Passes) and adds a dropdown under Trip activities. Adds **Save trip** at the top right of the trip board and a **Saved trips** button in the header to open or delete saved trips. On the Passes page, adds a link to each mountain's own lift ticket page. Shows "snow in the past 7 days" on mountain pages from the same reading as the home snow check, and adds an "Open this drive in Google Maps" button. |
| `js/3-upgrades/67-trip-checks.js` | Safety checks found by testing 100 different trips: swaps a leave date that comes before the arrive date, says "Just you" instead of "1 people", refuses to price a road trip across an ocean (it tells you to choose Fly), warns when dates have passed or fall outside the ski season, and understands a city typed without its state ("Denver"). |
| `js/3-upgrades/68-departure-places.js` | Where you leave from: ZIP codes are placed exactly (before, only the first 3 digits were used, which put Mammoth Lakes near Mojave and made drives hours too long). You can also leave from a state ("Colorado" starts from Denver) or a ski resort ("Mammoth Mountain (ski resort)"). Both show up in the suggestions. |
| `js/3-upgrades/69-stay-on-page.js` | Refreshing the page keeps you on the same page, step and mountain. A new visit (or a new tab) starts on the home page. |
| `js/3-upgrades/70-look-and-feel.js` | Today's US to Canadian dollar rate for the USD/CAD button (free central-bank rates, checked twice a day), the soft ski photo behind each page, and the light that follows the mouse on computers. The page background photo is switched off for the current look, so it isn't downloaded. |
| `js/3-upgrades/71-home-extras.js` | Two home page sections under the opening video, in this order: "How it works" first, then "Most snow this week" (top 5 snowiest ski areas, live). "How it works" is the short how-it-works video beside three steps. It plays silently while on screen, with a Sound on button. |
| `js/3-upgrades/72-pass-cards.js` | Passes page: "Do you have a pass?" as four tall cards (Epic, Ikon, Mountain Collective, Indy), each with its kinds underneath and a link to its website. The card art is our own photos, not the companies' logos.  Also shows the multi-day passes (Epic Day Pass, Ikon Session Pass, Indy Learn to Turn and Destination Upgrade), each with its price. |
| `js/3-upgrades/73-updates-dropdowns.js` | "Mountain updates" in the top menu has a dropdown of US regions (Rockies, West Coast, Northeast, Mid-Atlantic, Midwest) and International; picking one opens that region's first mountain. The page's mountain list uses the same groups, and opens on your trip's mountain or Vail. Also removes the home page's old "How much snow fell" section: "See recent snowfall" goes to "Most snow this week", and Pip's snow bubble opens that mountain's updates. |
| `js/3-upgrades/74-pip-finds.js` | Pip answers snow and things-to-do questions with live facts (snow in the past week, real nearby places) and its button opens Mountain updates or Trip activities on that mountain with the right kind picked. |
| `js/3-upgrades/75-world-home-cities.js` | More places to leave from: big world cities (Tokyo, Sydney, Mexico City, London and about 60 more, each from its main airport) and Canadian postal codes (M5V leaves from Toronto). Typing just "London" or "Melbourne" means the big world city; add the state or province ("London, ON") for the smaller one. |
| `js/3-upgrades/76-airline-logos.js` | Shows each airline's logo next to its flights in the flight list (Southwest, Delta and so on), so people can tell which airline it is. The logos load from Google's flight logo pictures; if one can't load, a colored badge with the airline's two-letter code shows instead. |
| `js/3-upgrades/77-car-and-shuttle-links.js` | Rental car and airport shuttle links that fit the mountain. Rental cars: Kayak, Expedia, a map of the rental counters and Turo, all at the airport you fly into, with your dates. Shuttles: the real shuttle companies for about 100 destination mountains in the US, Canada, Japan, Europe, Australia and New Zealand (the `SHOP` and `SHMT` lists at the top; add a company there), plus a map and a search that work for any mountain. On the Transportation question, "Find rental cars" and "Find airport shuttles" buttons (once there's an airport you fly into) open them in the same pop-up box as the flights. The Book it page's rental car and shuttle boxes, and those rows on the trip board (yours and a shared one), have the same buttons (a rental car you already booked keeps its own link). Lodging works the same way: a "Find places to stay" button (Airbnb, Vrbo, Booking.com, Expedia and a map, with your dates and group) on the Where you're staying question, Book it and the trip board; the Stay22 map button stays. The ski pass has a "Find lift tickets" button too (the mountain's ticket page plus each season pass that covers it, with its price and days there). Rental car links use your flight times for pickup and return. The shuttle pop-up lists your landing time, flight home and group size to type into the shuttle company's site. |
| `js/3-upgrades/78-board-address.js` | While a trip board is open, the address bar shows that trip's own link (the short skitripkit.com/#s=… one on the live site). So copying the address or using the phone's Share button sends the trip, not just the home page. Leaving the board puts the plain address back. |
| `js/3-upgrades/79-flight-price-pick.js` | When you pick a flight from Find flights, its price goes into "What your flights cost you" and the trip total. Round trip adds there + back; one way uses just the flight there. A note under the box shows the math. You can still type your own amount. |
| `js/3-upgrades/80-price-times-and-paid.js` | Two things. Flight prices say how long ago they were checked ("checked 23 min ago"). And the trip board has a "Who's paid" list for groups: each person's share of the lodging (and gas when driving), editable names and a Paid checkbox. The list goes along in the share link, so sending the link again shows friends who has paid; on their screen it's read-only. |
| `js/3-upgrades/81-map-state-counts.js` | Shows each state, province, region or country with its number of ski areas in parentheses, like "Colorado (28)": when you hover or tap an area on the maps, and in the planner's "State, province or region" list. |
| `js/3-upgrades/82-pages-follow-trip.js` | Trip activities and Mountain updates open on your trip's mountain, including after you open a saved or shared trip. If you pick another mountain on those pages, it stays until the trip's mountain changes. |
| `js/3-upgrades/83-destination-tidy.js` | Tidies the "Choose your ski destination" page: Region and Pass dropdowns instead of two rows of buttons, a "Colorado (28) ×" tag when a state is picked, no state buttons under the map, and each mountain shows as "Name (state)" with its pass as a colored badge on the right (no prices in this list). Each pass shows as a small upright pass card with its name on it, our own design and the same shape for every pass (only the colors change), so no company logos are used. Mountains on no pass just say "No pass" in plain text. The map is unchanged. |
| `js/3-upgrades/84-phone-tab-menus.js` | On phones, tapping a tab in the bottom bar (Plan a trip, Updates, Activities, Passes) goes straight to that page, with no pop-up menu. The dropdowns in the computer menu at the top are unchanged. |
| `js/3-upgrades/85-start-at-top.js` | Every time you move to another page (a menu tab, a planner step, the next or previous trip planner question, a mountain page or an info page), it opens at the very top, on phones and computers. Changing something on the same page keeps your place. |
| `js/3-upgrades/86-snow-report-to-updates.js` | Snow report links open that mountain in Mountain updates instead of another site (when Mountain updates covers it). |
| `js/3-upgrades/87-nothing-preselected.js` | Nothing in the trip planner is picked for you. Anything you haven't picked shows "Not set" and adds $0, in the planner, cost breakdown, Book it and trip board. |
| `js/3-upgrades/88-pip-ski-in.js` | When the site opens, Pip skis in from the top right on two separate skis, making big smooth turns and getting closer with each one, leaves two thin ski tracks, and lands in the bottom right. Plays every time the site opens or is refreshed. |
| `js/3-upgrades/90-pip-safety.js` | If someone tells Pip about suicide or self-harm, Pip answers right away with crisis helplines (988, Samaritans, findahelpline.com) instead of trip help. Nothing is sent to the AI. |
| `js/3-upgrades/91-pip-page-entrance.js` | Every time you switch main sections (not planner steps), Pip arrives in the bottom right with a different one of six short entrances (quick carve, hockey stop, big air, snow wipe, snowball, powder pop). |
| `fonts/righteous.css` | The Righteous font (headings and the logo), served from this site. Its license is `fonts/OFL-righteous.txt`. |
| `js/3-upgrades/42-booked-reservations.js` | Boxes in the cost breakdown for what you paid: one lodging total (split by people) and your flights (pick a flight from a list for your route and airline, or type the airline, flight number and times, for there and back, the cost of one person's flights, and a 'count everyone on the same flight' box). Also the Individual / Group toggle on the trip board. Those amounts replace the estimates, and the shared trip board shows them. After you pick your last flight, the planner moves on to the next question (Lodging) instead of jumping ahead to Book it. |
| `netlify/functions/flight.js` | Looks up takeoff and landing times from the airline, flight number and date. Needs a flight-data key in Netlify, otherwise people type the times. It also finds where to buy a picked flight (the "Book on" buttons): it asks Google Flights, through the same SerpApi key, for that flight's sellers, airline first. |
| `netlify/functions/auth-config.js` | Hands the browser the public sign-in settings: the two Supabase ones (`SUPABASE_URL`, `SUPABASE_ANON_KEY`, set in Netlify) and the public Google Client ID. Refuses a secret key by mistake. |
| `netlify/functions/drive.js` | Works out the road distance and driving time from your home to a mountain, using free OpenStreetMap services. It also finds exactly where a ZIP code or a ski resort is, for the "leaving from" box. Each answer is kept for 30 days. |
| `netlify/functions/conditions.js` | Lift, trail and snow reports for the Mountain updates tab, from the free ski-run-scraper project on GitHub. Also asks Gemini to pick the best runs from each mountain's real trail list. Each mountain describes difficulty in its own words, so it reads that mountain's whole list of words before deciding green, blue, black or double black. Cross-country, snowshoe and uphill routes are left out, and a run reached from two lifts counts once. |
| `netlify/functions/places.js` | Places near a mountain for Trip activities, free with no key: the Wikivoyage travel guide's listings plus OpenStreetMap's search (Nominatim). Restaurants, bars, shops and spas from the guide are only shown if they're also on the map, since guides go out of date. Netlify keeps each answer for 30 days. |
| `netlify/functions/weather.js` | Gets the 3-day forecast from WeatherAPI.com. Needs `WEATHER_API_KEY` in Netlify, otherwise the forecast card is hidden. |
| `netlify/functions/grating.js` | Gets a mountain's Google star rating and number of reviews for the Pip rating (Google Places). Needs `GOOGLE_PLACES_API_KEY` in Netlify; without it the Pip rating just leaves Google out. Google doesn't allow keeping its ratings, so it asks each time a mountain page opens (remembered for an hour), and the daily cap in Google Cloud keeps it free. |
| `js/3-upgrades/44-short-share-links.js` | Makes the link you send very short and opens it straight on the finished trip board. |
| `js/3-upgrades/45-mountain-forecast.js` | Adds the 3-day weather forecast card to each mountain page. |
| `netlify/functions/share.js` | The server part for short links: saves a trip under a short code and gives it back when someone opens the link. Uses the same database as the ratings. |
| `js/3-upgrades/43-remember-choices.js` | Remembers the trip you're working on in this browser tab only, so a refresh keeps it. A new visit or new tab starts a blank trip, even when signed in. Saved trips are the way to come back to one. |
| `js/3-upgrades/37-lodging-explorer.js` | Also holds the 'Show live hotel prices' button and the hotel cards on mountain and booking pages. |

Netlify settings it reads: `AMADEUS_CLIENT_ID`, `AMADEUS_CLIENT_SECRET` (prices), `GOOGLE_PLACES_API_KEY` (photos, optional). With none set, the site shows its normal estimates and search links.


Category photos for Trip activities: `images/act-food`, `act-snow`, `act-shop`, `act-spa` (`.jpg` large for the banner, `-sm.jpg` for the tiles). Free photos from Unsplash (Unsplash License).


## Icons and link preview

| File | What it is |
|---|---|
| `images/icon.svg`, `images/icon-32.png` | The browser-tab icon: Pip's head on a blue tile. |
| `images/apple-touch-icon.png`, `images/icon-192.png`, `images/icon-512.png` | Icons for phone home screens. |
| `images/link-preview.png` | The picture that shows when someone texts or posts a skitripkit.com link (1200 × 630). |
| `images/bg-carve.jpg`, `bg-jump.jpg`, `bg-racer.jpg`, `bg-lift.jpg`, `bg-ridge.jpg` | Ski photos you supplied (Dec 2026), shown faded behind the pages, on the pass cards and in "How it works". bg-carve is cropped so the orange "coaching" box in the original is left out. |
| `site.webmanifest` | Tells phones the site's name and icons. |
| `SETUP-ACCOUNTS.md` | Step-by-step for turning on Google sign-in (Supabase + Google Cloud). |

| `images/how-it-works-2.mp4` and `how-it-works.jpg` | The "9 tabs vs one booking" video in the home page's How it works section, and the still shown before it plays. Cut to 17.6 seconds so it stops before the TikTok end card that says "Link in bio". |


## Mountain pages for Google

| File | What it does |
|---|---|
| `mountains/` | One simple page per mountain (671 of them) plus a list of all of them, so people can find Ski Trip Kit by searching for a mountain on Google. Each page has a button that opens the planner on that mountain. Made automatically, so don't edit them by hand. |
| `css/mountain-pages.css` | The look of those mountain pages, matching trail-sign.css (Barlow fonts, sign yellow button). |
| `sitemap.xml` and `robots.txt` | Tell Google which pages exist. |
| `tools/make-mountain-pages.py` and `tools/mountain-list.js` | Remake the mountain pages, list and sitemap. Ask Claude to rerun them when mountains are added. |
| `tools/match-openskimap.py` | Remakes `run-difficulty.js` from the latest OpenSkiMap download. Ask Claude to rerun it once or twice a season. |

## Font and site settings

| File | What it is |
|---|---|
| `fonts/barlow.css`, `fonts/barlow-*.woff2`, `fonts/barlow-condensed-*.woff2` | The site's fonts (Barlow for text, Barlow Condensed for headings and prices), kept on our own site so visitors' browsers don't contact Google. |
| `fonts/OFL-barlow.txt` | Barlow's free font license (SIL Open Font License), which must travel with the font. |
| `fonts/geist.css`, `fonts/geist-*.woff2`, `fonts/OFL.txt` | The old font (Geist) and its license. No longer used by any page; safe to delete. |
| `netlify.toml` | Netlify settings: where the server functions are, which internal files (notes, tools, old screenshots, unused photos) are hidden from the website, and basic security headers. |
