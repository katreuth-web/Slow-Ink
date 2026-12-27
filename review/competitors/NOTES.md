# Competitor demos — raw capture notes

Measured, not remembered. Each entry records what was actually fetched and read.
Commentary is deliberately withheld until the owner says the set is complete.

| # | Product | URL | Built as | Size | Hosting | Storage | Sells via |
|---|---|---|---|---|---|---|---|
| 1 | MinaPaperie 2027 | minapaperie-live-demo.beigecupcake128.chatgpt.site | one HTML file, 5 inline style blocks, embedded fonts (data: URIs) | 5.6 MB | chatgpt.site | localStorage (2 refs) | not shown in demo |
| 2 | JPS Digital Pages | demo.jpsdigitalpages.com | demo HUB: 86 products, each a page embedding the real app in a sandboxed iframe with a device-frame switcher | hub 155 KB; one app 1.26 MB | own domain | IndexedDB (inner app) | Etsy (jpsdigitalpages.etsy.com) |
| 3 | CalmBloom | wellkept-tools.github.io/Anxiety-Overwhelm-planner | one HTML file, inline CSS + minified inline JS | 102 KB | GitHub Pages | IndexedDB, localStorage fallback | purchaseUrl present but EMPTY |
| 4 | Aura Student Planner | demo-nv-aura-1student-planner.pages.dev | React + Vite build, hashed assets, framer-motion | 3 KB shell + 1.19 MB JS + 147 KB CSS | Cloudflare Pages | localStorage (2 refs) | Etsy listing 4582091771 |
| 5 | papermetric Life Planner Studio | getpapermetric.com/demo/life-planner-studio/ | Astro site, preloaded self-hosted fonts, GTM analytics, Pinterest tag | 49 KB page | own domain | none in page | Etsy listing 4633326143 |
| 6 | 2027 Ultimate Life Planner (Gull) | plannersbygull-preview.pages.dev | one HTML file, base64 data-URI manifest, PWA-capable | 1.27 MB | Cloudflare Pages | localStorage (7 refs) | not shown in preview |
| 7 | NovaTrack Soft Reset Life & Home Planner | demo-nv-adhd-life-planner-sr2299.pages.dev | React + Vite build, hashed assets, localised UI string table | 2 KB shell + 1.07 MB JS + 335 KB CSS | Cloudflare Pages | localStorage (1 ref) | "Get Full Version" button |
| 8 | Holly / Hannah's Family Planner | studio.meganisathome.com/holly-demo | app served inside a cross-origin iframe from canvacode.com (Canva-built); wrapper is a site builder's page | wrapper 32 KB | own subdomain + canvacode.com | none visible in wrapper | not shown in demo |
| 9 | My 2027 planner, built with Claude (Vibha Ramprakash) | vibha-ramprakash.github.io/claude-2027-planner | landing page + one self-contained HTML template, inline style block, no external JS or CSS | landing 14 KB, template 158 KB | GitHub Pages | localStorage (3 refs) | FREE - gives away the template and the prompts to build your own |
| 10 | Beatifly Budget Planner (Private Edition) | demo.beatifly.com | one self-contained HTML file, 2 inline style blocks | 1.97 MB | own subdomain | localStorage (8 refs) AND IndexedDB (2 refs) | not shown in demo |
| 11 | NovaTrack Voyage travel planner | demo-travel-planner-by-novatrack.pages.dev | React + Vite build, hashed assets | 1 KB shell + 1.31 MB JS + 162 KB CSS | Cloudflare Pages | none in bundle (demo resets) | Etsy listing 4638717003 |
| 12 | My Little Life sticker planner | try-sticker-planner.pages.dev | hand-written multi-file: index.html + app.css + demo.css + 8 separate JS files (core, p-today x3, p-misc, i18n x3, demo); redirects >=861px to desk.html | ~280 KB total | Cloudflare Pages | localStorage, A.save() called 41 times | Etsy listing 4638052867 |
| 13 | Girly Life Planner (MANALIH) | girly-life-planner-demo.netlify.app | one self-contained HTML file, inline CSS and JS; registers a service worker only when a manifest is present, so the PAID build ships one | 200 KB | Netlify | localStorage (1 ref; demo does not save) | Etsy |

## Palette and type, as measured in the browser

| # | Background | Text | Typeface |
|---|---|---|---|
| 1 | rgb(251,246,239) warm cream | rgb(81,45,29) dark brown | Book/Georgia serif + Sans |
| 4 | rgb(248,250,252) cool near-white | — | Plus Jakarta Sans + Dancing Script |
| 5 | rgb(245,240,234) warm stone | rgb(28,25,23) near-black | DM Sans + Cormorant Garamond |
| 6 | rgb(251,240,246) pale pink | rgb(46,33,64) deep purple | Plus Jakarta Sans + Newsreader |
| 7 | measured in browser | measured in browser | Plus Jakarta Sans + Playfair Display + Alex Brush |
| 8 | rgb(244,241,232) warm oat | - | DM Sans |
| 9 | rgb(14,10,51) deep indigo (DARK by default) | white | Outfit |
| 10 | rgb(241,238,230) warm bone | rgb(31,28,26) near-black | Figtree |
| 11 | measured in browser | - | Plus Jakarta Sans Variable |

## Scale and demo gating, in their own words

- **1 MinaPaperie** — 12 sections: Today, Vision, Planner, Money, Goals, Wellness, Mindset, Style, Travel, People, Library, Household.
  Bar: "Live demo · Sample data only · Changes reset on reload · Sync and export off"
- **2 JPS** — 86 separate products, grouped: home/family money, business, life/celebrations, school/study, plus Spanish and French editions.
  "Try every app before you buy. Each demo is the real app with a full year of sample data."
- **3 CalmBloom** — 20 sections. Per-type entry caps (mood 2, reframe 1, control 5, gratitude 2, affirmations 10, assistant 3); boundaries, coping and review locked.
- **4 Aura Student** — 3 sections in demo: Today, Assignments, Schedule. Repeated "Get Full Version" / "Unlock the full Aura Student Planner on Etsy."
- **5 papermetric** — 11 numbered sections, most marked "(full app)": Today, Calendar, Inbox, Tasks & Projects, Habits, Money, Goals, Home, Notes & Journal, Trips, People, plus Settings and Instructions. Has "Reset demo" and an onboarding checklist "0 of 4 done".
- **7 NovaTrack** - 14 sections: Today, Home Reset, Brain Dump, Calendar, Habit Tracker, Goals & Projects,
  Self-Care, Menstrual Tracker (marked NEW), Budget & Money, Focus Space, Mood & Energy, Meals & Groceries,
  Gentle Routines, Life Admin, Settings. Light/dark toggle. Demo strings: "Editing is available in the full
  version", "Unlock the full version to create your own workspace". Ships a localised string table.
- **8 Holly** - 10 collapsible hubs plus Today and Quick notes: Planning, Goals & growth, Money,
  Meals & kitchen, Family & home, Home management, Health & wellness, Lifestyle, Keep safe, plus a
  "Start here: guide" and Settings. Has a "Reset demo" control.
  Bar: "Sample planner. Changes reset on reload. Backups, uploads, printing and exports are off."
- **9 Vibha Ramprakash** - NOT a competitor: a free template plus the prompts to build your own,
  shared by an AI-education account. 9 sections: Today, My week, Food, Workouts, Goals, Chapters,
  Life wheel, My story. Has sound effects ("Tap sounds on") and a "Show sample data" toggle.
  Landing copy: "One file. Works in any browser, best on a laptop." The only DARK-first design in the set.
- **10 Beatifly** - a BUDGET planner, not a life planner. Opens on a personalisation wizard rather than a
  dashboard: "Welcome to Your Budget Planner. Let's personalize your planner and get you started", with
  "Moving from another device? Restore a backup file". Header reads "PRIVATE EDITION - STORED ON THIS DEVICE".
  Only one in the set to lead with privacy as the headline claim.
- **11 NovaTrack Voyage** - a TRAVEL planner, same maker as #7. 9 sections: Today, Trips, Itinerary, Bookings,
  Budget, Packing, Documents, Journal, Settings. "FREE DEMO - One-time purchase. No subscription." and
  "Your changes will reset when you refresh." Sells content as a feature: "Unlock 107 destination covers
  across 62 countries". Etsy listing titled "...ADHD-friendly digital".
- **12 My Little Life** - analysed earlier in this session. The only MULTI-FILE build in the set, and the
  same architecture Aura uses. Localised into at least six languages (149 KB of translation data: EN, ES,
  FR, DE, IT, PT). Separate desktop page. Demo strings: "Your changes are not saved in this demo. Install,
  backup and the other pages are in the full version." and "Liked it? Get the full version on Etsy".
  The paid version is pitched as "Install it like an app, works offline, backup included" - i.e. a PWA.
- **13 Girly Life Planner** - analysed earlier in this session. 22 sections against Aura's 23, and the
  closest direct overlap in the whole set: an all-in-one life planner aimed at the same buyer.
  Positioned as "an ADHD-friendly all-in-one" by MANALIH. Demo bar: "FREE DEMO - Explore all 22 sections
  with example data. Adding, editing and saving are unlocked in the full planner. Get it on Etsy."
- **6 Gull** — "60 sections · 8 hubs". Bar: "browse all 60 sections. Adding & editing unlocks in the full version; nothing you tap here is saved." Mobile tabs: Dashboard, To-Do, Habit, Mood, Expense, All 60. Has a dark-mode toggle.

## Screenshots (iPhone 13 width, WebKit)

d1/mina-iphone.png · d2/hub-iphone.png · d2/adhd-iphone.png · d4/aura-student-iphone.png
· d5/papermetric-iphone.png · d6/gull-iphone.png · d7/novatrack-iphone.png · d8/holly-iphone.png · d9/landing-iphone.png · d9/template-iphone.png · d10/beatifly-iphone.png · d11/voyage-iphone.png · d12/mylittlelife-iphone.png · d13/girlylife-iphone.png

Owner's own note: papermetric (5) is the one she rates as the strongest threat.
