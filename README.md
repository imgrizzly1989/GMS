# GMS — Garden Messagerie

Static French and Arabic site for Casablanca to Dakar and Nouakchott. The supplied GitHub repository was empty when inspected on 8 December 2026. The HTML templates, logo, photographs, typography, CSS and quote module were recovered from the public Vercel deployment. The original unpublished build scripts and deployment settings could not be reconstructed from public HTML.

## Build and maintain

Use Node 20 or newer. Run `node build.mjs`. The complete static site is in `dist/`. Vercel settings are supplied in `vercel.json`. Use the existing Vercel project and its existing alias to retain the six previously published URLs. Preview changes before promoting. A static host must serve directory index pages and return 404 for missing pages.

* Change prices, phone, email, locality and verified business details in `src/business.json`, then rebuild. Prices include only the quoted weight-based transport estimate. WhatsApp and phone links use the same number as the JSON-LD. Add a verified Google Maps listing URL and the street address only after the owner confirms them.
* Edit French and Arabic page copy and paired slugs in `src/pages.mjs`. Homepage and selected existing guide fragments are in `src/templates/`. Homepage anchors, RTL layout, responsive photography, keyboard controls and the quote flow are preserved.
* Add a confirmed departure to `departures` with a route key (dakar or nouakchott) and an ISO date (YYYY-MM-DD). Rebuild when dates change and after a departure expires. Confirm the loading cut-off separately before promising a place.
* Set production build variables `GSC_TOKEN` for URL-prefix HTML verification and `GA4_ID` for analytics. For a Search Console domain property use DNS verification instead. Without an ID the release loads no analytics. Configure the Google Analytics web stream with enhanced measurement disabled, particularly outbound clicks, site search and form interactions, before activation. The custom events deliberately exclude phone numbers, message text, weights, and query strings. Visitors opt in via the footer, can change their choice, and Global Privacy Control suppresses activation.
* Mark whatsapp_click as a key event in GA4. Break down organic landing sessions and clicks by landing page and language. In WhatsApp Business, label an inquiry qualified only after the destination, approximate weight and intent to ship are confirmed. Reconcile weekly counts with booked shipments and kilograms separately. An outbound click alone cannot establish that a message was sent. Do not upload private conversations to analytics.
* Run `python tests/audit.py` after building. It needs lxml, Playwright and a compatible Chromium executable. Set CHROMIUM to its path if needed. Results are written to audit.json. Test data and scripts are excluded from the static publish directory.

## Custom domain

Once the final hostname, DNS and TLS are confirmed in the same Vercel project, set SITE_ORIGIN to the final HTTPS origin without a trailing slash and run `node migration.mjs https://YOUR-DOMAIN` locally with the real hostname. Commit the generated vercel.json and deploy; the tool prepares a host-scoped 301 for the old production alias. Check status and Location on homepage and nested Arabic and French URLs. Ensure the destination reaches a 200 page in one hop. Submit its sitemap in Search Console and monitor the old and new properties. No migration is active in the supplied configuration.

## Production acceptance

Verify that Vercel's production alias has the expected commit, all 20 sitemap URLs return 200, the random missing-path test returns 404, canonical and language links use the final hostname, and no production response has X-Robots-Tag: noindex. Keep preview deployments out of search. Test the consent flow and DebugView against the actual GA4 property. Validate the public deployment in Google's Rich Results Test and URL Inspection. Compare mobile field data at the 75th percentile after sufficient visits. The tests supplied here cover the generated release and local HTTP serving.
