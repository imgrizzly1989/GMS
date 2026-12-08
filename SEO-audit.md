# GMS technical SEO release • 8 December 2026

## Release status and scope

The published site delivered static HTML, public ES modules, local WOFF2 fonts and responsive WebP images. Its six sitemap URLs returned HTTP 200, its robots file allowed crawling and a missing path returned HTTP 404. Neither the production headers checked nor the six retrieved documents showed a noindex directive. These observations establish crawl eligibility, not indexing or rankings. The supplied GitHub repository reported zero commits. The release was reconstructed from the deployed assets and tested locally; the live deployment has not been updated.

## Search architecture

Each row supplies one page in each language. Country-level parcel and city-level baggage queries share one route page per destination. Price pages answer the calculation question and show worked examples. The homepage owns the broader messagerie Maroc–Afrique intent and the homepage calculator anchor remains usable.

| Search intent | French path | Arabic path |
|---|---|---|
| Messagerie Maroc–Afrique | / | /ar/ |
| Casablanca–Dakar baggage and Morocco–Senegal parcels | /envoi-bagages-casablanca-dakar/ | /ar/casablanca-dakar/ |
| Casablanca–Nouakchott baggage and Morocco–Mauritania parcels | /envoi-bagages-casablanca-nouakchott/ | /ar/casablanca-nouakchott/ |
| Senegal price per kg | /tarif-colis-maroc-senegal/ | /ar/tarif-maroc-senegal/ |
| Mauritania price per kg | /prix-bagages-maroc-mauritanie/ | /ar/tarif-maroc-mauritanie/ |
| Had Soualem agency | /agence-bagages-had-soualem/ | /ar/agence-had-soualem/ |
| Interactive calculator | /calculateur-tarifs/ | /ar/calcul-tarifs/ |
| Departures | /prochains-departs/ | /ar/prochains-departs/ |
| Packing | /guide-emballage/ | /ar/guide-emballage/ |
| Conditions and restricted goods | /conditions-transport/ | /ar/conditions-transport/ |

## Competitors and implemented responses

These observations apply to the reviewed pages. They establish no traffic estimates, keyword volumes or rankings.

| Competitor | Evidence observed | GMS implementation |
|---|---|---|
| Gaal-SN Express | Its booking flow distinguishes air and road, shipment packs and collection thresholds. [Booking flow](https://www.gaalsn-express.com/reserver?mode=air) | Both GMS routes display a direct weight calculation and a WhatsApp handoff. The Mauritania guide addresses the practical question of a recipient outside Nouakchott. |
| Road Force | Its Nouakchott page introduces a Morocco–Senegal shipment beneath the Nouakchott heading. [Route page](https://www.roadforcetransportinternational.net/transport-casablanca-nouakchott.html) | Route-specific copy, country, examples and calculator destination agree on Nouakchott in French and Arabic. |
| Naji Transafrique | Public listings show dated shipping announcements and telephone contacts. The reviewed evidence is a third-party reproduction. [Listing](https://www.transplo.com/MA/Casablanca/553501834511121/Naji-Transport-d%27Afrique) | A stable departures URL per language lets customers distinguish a confirmed departure from an inquiry and ask about the cut-off. |
| Eslan Transport | Its homepage leads with parcel tracking and explains deposit, weighing and declaration. [Homepage](https://eslantransport.com/) | Practical guides help customers before a shipment exists, including measuring a bulky box, numbering multiple pieces and describing contents for approval. |
| Trans Afric Alami | It offers corridor information, quotes, tracking and an agenda. At review its upcoming departures awaited publication. [Homepage](https://www.transafricalami.com/) | Separate destination status, price context and a direct WhatsApp path keep the departure page useful while dates are pending. |

## Validation and limits

* The local HTTP crawl checked every sitemap URL for a 200 response and checked a missing URL for 404. Checked 378 internal references across 20 documents, including anchors and social preview image references. Zero missing targets.
* Each document had a unique title, description and H1, self-canonical, reciprocal French and Arabic annotations, x-default, social metadata and readable static HTML. Checked 18 non-home breadcrumb trails.
* Parsed every JSON-LD graph and checked types and properties against the published Schema.org vocabulary. Verified business identity, country, offer currency, kilogram reference and breadcrumb targets. Google rich-result eligibility and the actual Google-selected canonical await public deployment and Search Console.
* Browser tests covered French and Arabic home and calculator pages, both destinations, Arabic decimal input, invalid negative input, weight presets and generated WhatsApp links. No JavaScript page errors or horizontal overflow in 20 mobile visits.
* Chromium mobile emulation used a 390 × 844 viewport, 2× device scale, cold cache, 4× CPU throttling, 100 ms latency and 1.6 Mbps download. One visit per page. Largest observed LCP was 1.072 s, maximum cumulative layout shift was 0.0132 (rounded upwards), and longest sampled interaction was 64 ms. These are local lab observations. There is no field INP measurement for the release.
* An isolated tracking build used a test measurement ID and intercepted the Google script. Verified zero tag downloads before opt-in and dispatch of all four custom event types after opt-in. Live GA4 ingestion and real qualified conversations remain unverified.
* Verified migration configuration generation with a test domain in an isolated copy. Production redirect execution, TLS, CDN headers, caching and index-file normalization must be verified after deployment.

## Owner decisions, in priority order

1. Restore write access to the supplied GitHub repository and connect the existing Vercel project to its production branch. The GitHub integration rejected the initial write with HTTP 403; the direct git client had no credentials. Verify project alias and rollback deployment before promotion.
2. Confirm the final domain and provide Search Console access or its verification token, the GA4 web measurement ID and access to configure the stream. Submit the 20-URL sitemap, inspect one URL per page type and language, and record a baseline by query, country, language and landing page.
3. Confirm the real public business name, exact customer-facing address, whether customers may visit, and the verified Google Business Profile URL. The site uses the known locality and public telephone. Add the verified listing and address through business.json. Do not publish an office at either destination without verification.
4. Supply confirmed departures, deposit cut-offs, pickup points, price inclusions, any minimum charge or bulky-item rule, and approved conditions covering acceptance, exclusions, compensation and claims. Until supplied the site asks customers to confirm the applicable terms. Rebuild after confirmed dates expire.
5. Agree a weekly qualified-inquiry definition with the WhatsApp operator. Track organic search entries and click-throughs in GA4 and count actual route-qualified conversations and bookings separately. Record a pre-launch baseline; compare consecutive 28-day windows, segmented by destination. Ranking or inquiry growth is unmeasured at delivery.

## File inventory

The accompanying FILES.txt lists every source, test and generated output file. Main maintenance points are build.mjs (HTML and SEO generation), src/business.json (commercial data), src/pages.mjs and src/templates/ (bilingual copy), src/app.mjs and src/quote.mjs (calculator), src/metrics.mjs (consent and conversion events), src/edition.css and src/guides.css (existing visual design), src/assets/ (original brand and media), vercel.json and migration.mjs (hosting), tests/audit.py and audit.json (verification). The repository originally had no tracked files, so all paths are additions relative to that repository.
