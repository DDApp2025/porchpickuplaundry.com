# Search ranking notes for porchpickuplaundry.com

App LAUNCH_PLAN.md section 15 (Robert, 2026-12-20). Everything on the site is built by
`node scripts/build-facts.mjs` from the app's settings (`/api/public-facts`, saved in `data/facts.json`),
the templates in `templates/`, the page text in `scripts/site/content.mjs` and the guides in
`content/guides/`. Do not edit the built pages by hand: the daily GitHub Action rebuilds them.

## A. Search phrases, one main phrase per page

How these were chosen: from the plain words people use for this kind of service ("laundry pickup",
"laundry delivery", "wash and fold", "laundry service near me", "same day laundry", "comforter cleaning")
joined with the city names, and the question forms of those for the guides. No keyword tool or search
volume data was used, so the table says which phrase each page is built around, not how often it is
searched. After a few weeks, Search Console (Performance, Queries) shows the real phrases people used to find
each page; adjust the titles then. Each page targets one main phrase, so no two pages compete.

| Page | Main phrase | Also covers |
|---|---|---|
| `/` | laundry pickup and delivery Las Vegas | wash and fold Las Vegas, laundry service Las Vegas |
| `/es/` | lavandería a domicilio Las Vegas | recogida y entrega de ropa |
| `/las-vegas-laundry-pickup-and-delivery/` | laundry pickup prices Las Vegas (the facts page) | service area, how it works |
| `/laundry-pickup-las-vegas-nv/` | laundry service near me Las Vegas | laundry pickup Las Vegas NV, Spring Valley, Enterprise, Paradise, Centennial Hills |
| `/laundry-pickup-henderson-nv/` | laundry delivery Henderson NV | Green Valley, Anthem |
| `/laundry-pickup-summerlin/` | wash and fold Summerlin | laundry pickup Summerlin |
| `/laundry-pickup-north-las-vegas-nv/` | laundry pickup North Las Vegas | Aliante area ZIPs |
| `/wash-and-fold-las-vegas/` | wash and fold service Las Vegas | drop off laundry service (without the drop-off) |
| `/same-day-laundry-las-vegas/` | same day laundry service Las Vegas | rush laundry |
| `/comforter-cleaning-las-vegas/` | comforter cleaning Las Vegas | wash comforter, dog bed, large blanket |
| `/airbnb-laundry-service-las-vegas/` | Airbnb laundry service Las Vegas | short-term rental linens |
| `/laundry-service-for-small-businesses-las-vegas/` | towel laundry service Las Vegas | linen laundry for salons, studios, offices |
| `/get-paid-to-do-laundry-from-home-las-vegas/` | get paid to do laundry from home | earn money doing laundry Las Vegas |
| `/guides/laundry-pickup-delivery-cost-las-vegas/` | how much does laundry pickup cost | wash and fold prices |
| `/guides/wash-and-fold-or-dry-cleaning/` | wash and fold vs dry cleaning | care labels |
| `/guides/how-to-get-laundry-ready-for-pickup/` | how to prepare laundry for pickup | |
| `/guides/las-vegas-hard-water-laundry/` | Las Vegas hard water laundry | stiff towels, dingy clothes |
| `/guides/airbnb-laundry-turnover-las-vegas/` | Airbnb laundry turnover | linen sets |
| `/guides/earn-from-home-doing-laundry-las-vegas/` | earn from home doing laundry | independent contractor laundry |
| Spanish pages | the Spanish of the English phrase for the same page | |

## C. Neighborhood pages: none made, and why

Robert's rule: a neighborhood page only where something real and different can be said. The service is
the same in every ZIP code (same prices, same pickup windows, same Linen Concierges), and we have no local
facts about any neighborhood that are both true and different (no local customers yet, no local partners,
no local schedule). A page per neighborhood would be the city page with the name swapped: the thin,
duplicate pages the plan forbids. So each neighborhood is a short section on its city page, with its own
ZIP codes, instead:

| Neighborhood | Where it is covered | Why not its own page |
|---|---|---|
| Spring Valley | Las Vegas page, own section and ZIPs | nothing different to say beyond its ZIPs |
| Enterprise | Las Vegas page, own section and ZIPs | same |
| Paradise | Las Vegas page, own section and ZIPs | same |
| Centennial Hills | Las Vegas page, own section and ZIPs | same |
| Green Valley | Henderson page, own section and ZIPs | same |
| Anthem | Henderson page, own section and ZIPs | same |
| Mountains Edge | Las Vegas page (its ZIPs are in the list) | its ZIPs overlap Enterprise; nothing different |
| Southern Highlands | Las Vegas page (its ZIPs are in the list) | its ZIPs overlap Enterprise; nothing different |
| Aliante | North Las Vegas page (its ZIPs are in the list) | nothing different to say |

When there is something true and local (for example a pickup window only one area gets, or customers
there), make the page then.

## D. Removed from the home page (could not be verified)

The old home page had these business-customer offers. They are not in the app's settings and the app
has no such feature, so they were replaced with the honest per-bag service and the email address. Robert
can put them back if they are real:

- "From $12-$20 per bed set"
- "Weekly contracts and dedicated routes"
- "Flat weekly contracts"
- "Custom quote, dedicated route"

## G. Spanish needs a native speaker's review

The Spanish pages (`/es/`, the four city pages, `/es/lavado-y-doblado-las-vegas/`,
`/es/gane-dinero-lavando-ropa-desde-casa-las-vegas/` and the Spanish facts page) were written by Claude.
**They need a native Spanish speaker's review before the launch push.** The text lives in
`templates/i18n.js` (home page) and `scripts/site/content.mjs` (the other pages).

## H. Technical

- Every page: unique title and description (the build stops if two match, or if a description is over 155
  characters or a title over 65), one H1, canonical, hreflang pairs, Open Graph and Twitter tags.
- Title note: the home page title is Robert's exact words, "Laundry Pickup and Delivery in Las Vegas |
  Porch Pickup Laundry", which is 63 characters (the plan also asks for under 60; Robert's words were kept).
  The two facts page titles (section 14) are also Robert's exact words and longer.
- Structured data: LocalBusiness (no street address, areaServed instead, no ratings or reviews) with the
  prices as offers on the home and service pages; Service with offers; FAQPage built from the same text as
  the visible FAQ; BreadcrumbList on every inner page; Article on guides.
- Speed: fonts self-hosted (`fonts/`) and preloaded with font-display swap; images in WebP with width and
  height; lazy loading below the first screen; the page scripts sit at the end of the page, after the
  content, so nothing blocks the first paint (the only script in the head is one line that marks JS as on).
- `www.porchpickuplaundry.com` already redirects (301) to `https://porchpickuplaundry.com/`, and http to
  https. Nothing to do.
- `404.html` helps people find the main pages and is not indexed.
- `sitemap.xml` lists every page with its last change date (kept in `data/lastmod.json`, which changes only
  when the page's content changes). `google52a8a4460b8acba3.html` stays out of the sitemap and is never
  changed.
- IndexNow: `node scripts/indexnow.mjs` sends every sitemap address. The daily Action does this after a
  change.

### Lighthouse (mobile)

Run 2026-12-20 on the live site, Lighthouse 12, mobile (the default emulated phone and slow 4G), two runs
each, both runs the same:

| Page | Performance | Accessibility | Best practices | SEO |
|---|---|---|---|---|
| https://porchpickuplaundry.com/ | 99 | 100 | 100 | 100 |
| https://porchpickuplaundry.com/laundry-pickup-henderson-nv/ | 100 | 100 | 100 | 100 |

To run it again: `npx lighthouse https://porchpickuplaundry.com/ --only-categories=performance,accessibility,best-practices,seo --view`

IndexNow on 2026-12-20: all 28 addresses (27 pages and llms.txt) sent, answer 200.

## I. For Robert

### Google Search Console

1. Open https://search.google.com/search-console and sign in with the Google account you use for the
   business.
2. Add property, choose **URL prefix**, type `https://porchpickuplaundry.com/`.
3. Choose **HTML file** as the way to verify. The file (`google52a8a4460b8acba3.html`) is already live, so
   click **Verify**.
4. In the new property, open **Sitemaps**, enter `https://porchpickuplaundry.com/sitemap.xml`, click Submit.
5. Do the same for the app: add the URL prefix property `https://app.porchpickuplaundry.com/` (Google will
   offer the verification ways; tell Claude which one, and the file or tag goes into the app), then submit
   `https://app.porchpickuplaundry.com/sitemap.xml`.

### Bing Webmaster Tools

1. Open https://www.bing.com/webmasters and sign in.
2. Choose **Import from Google Search Console** and pick porchpickuplaundry.com. Bing copies the property
   and the sitemap.
3. IndexNow already tells Bing about every page change.

### Business listings (after the trade name is filed)

Use exactly the same name, phone and website everywhere:

- Name: **Porch Pickup Laundry Co.**
- Phone: **(702) 707-4919**
- Website: **https://porchpickuplaundry.com**
- Category: Laundry service (Google: "Laundry service"; also "Wash and fold service" where offered)
- Service area: Las Vegas, Henderson, Summerlin and North Las Vegas, NV. Hide the street address (it is a
  service-area business with no storefront).
- Short description (under 250 characters):
  "Laundry pickup and delivery in Las Vegas, Henderson, Summerlin and North Las Vegas. We pick up from your
  porch, wash with fragrance-free detergent, dry and fold, and bring it back, usually within 24 hours. Priced
  per bag."

| Listing | Where | Notes |
|---|---|---|
| Google Business Profile | https://business.google.com | Service-area business, hide address. Verification may be by video or postcard. |
| Bing Places | https://www.bingplaces.com | Can import from Google Business Profile once that is verified. |
| Apple Business Connect | https://businessconnect.apple.com | Shows in Apple Maps and Siri. |
| Yelp | https://biz.yelp.com | Claim or add the business; do not ask anyone for reviews in exchange for anything. |
| Nextdoor | https://business.nextdoor.com | Business page; neighbors can recommend it. |

No fake reviews, awards or "best" claims anywhere; ask real customers for honest reviews only after real
orders.
