# Run log

Decisions made on this repo, newest last. Times are America/Los_Angeles.

## 2026-12-16 | Branch app-backend-form | Become a Runner, Rush option, email contact, recurring removed

All changes are on branch `app-backend-form` only. Nothing was merged to `main`, so the live site is unchanged until that branch is merged.

### Item 8: Become a Runner
- Added "Become a Runner" to the top menu (one menu serves desktop and mobile; it sits before the Schedule Pickup button) and to the footer's Explore list.
- Added a short "Become a Runner" section directly above the footer (`id="runners"`): earn money washing and folding laundry from home, keep 89 percent of each order paid through Stripe, and what is needed (car, car insurance, washer and dryer, phone). Its button says "Become a Runner".
- Every one of these links goes to https://app.porchpickuplaundry.com/apply. Styling reuses the site's gold, navy and card styles.

### Item 9: Rush option on the booking form
- New checkbox `name="rush" value="yes"`, labeled "Rush service (+25 percent)", with the note "Your order is handled as a priority. Rush adds 25 percent to the order total." It sits under Number of Bags.
- No turnaround time is promised next to the checkbox, because the app does not define a rush turnaround. The pricing card further up still says "Same day, priority processing" and "Same-day completion"; that card was not part of this task and was left as is. Flagged for Robert.
- The form posts `FormData`, so the field is sent to the app (and to the Formspree fallback) only when checked; when unchecked nothing is sent, which means "no rush".
- Rush is a per-order choice, so it is not saved with the remembered contact details, and it is unchecked when the form resets after a confirmation. (The reset clears per-order fields by setting their value to empty, which would have broken a checkbox's value, so the checkbox is unchecked instead.)
- A dedicated CSS rule keeps the checkbox a normal checkbox, because the form's input styling makes every input full width with no native look.

### Item 10: No phone number, email instead of text
- No public phone number was given, so none is shown. The footer's fake `(702) 555-0100` link is replaced with a mailto link to info@nraai.com.
- The phone field's placeholder `(702) 555-0100` is now "Mobile number". The phone field itself stays (the app needs the customer's phone).
- "Text us" and "we'll text you" wording replaced with email wording in: the schedule banner, the FAQ intro, the service area FAQ answer, the booking intro, the success message, the error message and the two network error messages in the script. Mailto links to info@nraai.com where the text is HTML; the script messages are plain text and spell out the address.
- The schedule banner no longer says "Most pickups are confirmed within the hour", since confirmation now comes by email and depends on Runner availability. It says the customer is emailed a confirmation with a status link, which is what the app does.

### Item 11: Weekly recurring removed
- Removed the "Weekly Recurring Available" chip, the "Easy Recurring Service" item (weekly or biweekly schedule) under Why Us, and "recurring schedule" from the Order Details placeholder.
- Kept "Weekly contracts" on the commercial account cards: those are custom quoted business contracts arranged by hand, not the self-service recurring pickup feature.

### Checks
- No em-dashes or en-dashes in index.html, README.md or this file.
- Tag balance of index.html checked with a parser: no unclosed or mismatched tags.
- The app's end-to-end tests use `#pickupForm`, the field names, the "Schedule Pickup" button, `#formSuccess` and `#checkStatusLink`; none of these changed.

## 2026-12-17 | main and app-backend-form | Fixed specialty prices, Rush same day, English and Spanish

RUNLOG.md exists only on this branch, so the work done on `main` is logged here too.

### Item 15: specialty prices are fixed (main, then merged here)
- Specialty Items card: "Comforters $30 each", "Dog beds $20 each", "Large blankets $15 each", and the note "Fixed price per item." (the old note said priced by size and material, which no longer holds).
- FAQ answer: "Comforters are $30 each, dog beds $20 each, and large blankets $15 each."
- The Commercial card's "From $12-$20 per bed set" is a business quote, not a specialty item, so it was left as is.
- Commit 0d84051 on `main`, live on https://porchpickuplaundry.com (checked with curl).
- The merge of main into this branch for it (0445181) went out with git's default merge message, without the Co-Authored-By line. It is pushed and was not rewritten (no force push).

### Item 14: Rush means same day (this branch only)
- Rush card: "+25%" and "Same day" kept. List: Morning pickup (8am to 12pm); Back by 8 PM the same day; Book by 8 PM the evening before; Subject to Runner availability. Removed "Same-day completion", "Front-of-line processing" and "All Standard inclusions" so the card says only what the rules promise.
- Booking cutoff: the one the app enforces (src/lib/rush.ts in the app): Rush must be booked by 8 PM Las Vegas time (America/Los_Angeles) the evening before the pickup date. So no Rush for a pickup today, or for tomorrow once it is 8 PM or later in Las Vegas. The form computes Las Vegas time with Intl, whatever the visitor's own time zone, and re-checks every minute and at submit.
- Rush checkbox: disabled and unchecked when the PM window is picked, with the note "Rush is available for morning pickups."; disabled and unchecked when the date is too soon, with the always-visible line "Rush must be booked by 8 PM the evening before pickup." turned red. An empty window or date does not block Rush.
- Server errors: the app answers 422 with `errors: [{ field, message }]`. The form already showed every error message in the red error box; a "rush" field error now also refreshes the Rush box. Messages are joined with a space instead of ", ".

### Item 13: English and Spanish (main and this branch)
- `js/i18n.js` holds all visible text: one dictionary per language (`en`, `es`), keyed by string id. index.html keeps the English text (works without JavaScript and for search engines) and marks it with `data-i18n`, `data-i18n-html` (only text with a mailto link), `data-i18n-placeholder`, `data-i18n-attr` (alt, aria-label, meta description). The dictionaries hold keys for both versions of the page (main's text and email wording); each page uses the ones it needs. Another language is one more dictionary; the switch adds a button for it by itself.
- Switch: "English | Español" buttons in the top bar, outside the collapsible menu, so it shows on phones with the menu closed; 44px tap targets; active language filled navy. Spanish nav labels are longer, so the menu button now shows below 1100px (was 900px) and the links are a little tighter between 1100px and 1280px.
- Choice saved in localStorage `pplc_lang`. First visit: Spanish when the browser's first language starts with "es", else English; nothing is saved until the visitor clicks. `<html lang>` follows.
- Links to https://app.porchpickuplaundry.com get `?lang=es` or `?lang=en`; on this branch the status link after booking does too, and the form sends a hidden field `language` (`en` or `es`). Main's Formspree form does not get the field.
- Option values are now explicit (`AM (8am to 12pm)`, `PM (12pm to 8pm)`, `2 bags` ... `Under 2 bags ($10 delivery fee)`), so the values posted are the same in both languages while the visible text is translated.
- Error and status messages from the page script come from the dictionaries. A server message that matches an English dictionary string (for example the two Rush lines) is shown in the visitor's language; other server messages are shown as sent.
- Spanish: Las Vegas usage, "usted", brand name and "Runner"/"Runners" kept in English. Rush is "servicio urgente" in Spanish text. Example placeholders that are addresses or numbers (123 Main St, Las Vegas, 89101) are not translated. A native Spanish speaker should read the Spanish before launch.
- Browser built-in validation bubbles (required field) come from the browser in the browser's language; the site cannot change them.
- `scripts/check-i18n.mjs` (run `node scripts/check-i18n.mjs`): every key used in index.html exists in every dictionary, dictionaries have the same keys, no empty or placeholder values (TODO, FIXME and so on, case sensitive because "todo" is Spanish), the English dictionary matches the English in the page, no em dashes. Passes on both branches.
- Main got the i18n as its own commit (8ef0234) with only i18n changes; main was then merged into this branch and the conflict resolved by keeping this branch's content and adding the same markup.

### Checks run
- Playwright (Chromium, from the app repo's node_modules) against a local static server, on both branches: switch visible and 44px on a 390px phone with the menu closed; clicking Español sets lang, title, meta description, h1, app links `?lang=es`, localStorage; choice remembered after reload; an es-MX browser starts in Spanish; no visible text node outside a translated element; no raw keys shown; switching back to English gives exactly the original page text; option values unchanged; nav on one row at 1101, 1180, 1281, 1440px; form posts the same values (main to Formspree without `language`; branch to the app with `language=es`, `rush=yes`); Spanish phone error, and the error re-shown in English after switching.
- Rush rules (branch) with a fixed clock: AM tomorrow at 10 AM allowed; PM disables and shows the note; today disabled; tomorrow at 8:30 PM disabled, the day after allowed; a server "rush" error is shown (in Spanish when Spanish is selected).
- Main before and after the i18n commit, JavaScript on and off: same English text; the only addition is the switch.

## 2026-12-17 | main and app-backend-form | Runner renamed Linen Concierge, top bar (launch plan items 18 and 19)

- The role is now "Linen Concierge" (plural "Linen Concierges") everywhere a visitor can read it, in English and Spanish. The entries above keep the old word "Runner" because they record what was done at the time.
- `main` (live): a slim navy bar with a gold link at the very top of every screen, inside the fixed nav, so it stays visible while the nav shrinks on scroll: "Earn from home. Become a Linen Concierge" (Spanish "Gane dinero desde su casa. Hágase Linen Concierge"), linking to https://app.porchpickuplaundry.com/apply. The menu item, the section above the footer and the footer link say "Become a Linen Concierge"; in the opened mobile menu it is the first item.
- Spanish keeps "Linen Concierge" in English as the role name and explains it in plain Spanish in the section above the footer and in the Rush availability line. The bar and the menu are too short for the explanation. For the native Spanish reviewer.
- This branch: the Rush card line, the Rush form note and a code comment now say Linen Concierge. Internal names (`nav.runner`, `runner.*`, `pricing.rushRunners` keys, `.runner-card` classes, the `#runners` anchor) stay; nobody reads them.

## 2026-12-17 | Branch app-backend-form | Upfront card payment, $34.99 per bag, no under-minimum fee

Follows the app's design in `porchpickuplaundry-app/docs/UPFRONT_PAYMENTS.md`. This branch only; `main` (live) is unchanged.

- Prices: $34.99 per bag, $69.98 minimum (2 bags), Rush +25 percent with a 2 bag Rush minimum of $87.48 (6998 x 1.25 = 8747.5 cents, rounded to 8748). Changed in the Standard card, a new line on the Rush card (`pricing.rushMin`), the meta description, the FAQ and the form.
- "Under 2 bags ($10 delivery fee)" is gone: the form option and the `form.bagsUnder2` key are removed. The "2 bags" option now reads "1 or 2 bags (2 bag minimum)" and still posts `2 bags`. Pickup and delivery are free on every order (hero, Standard card, Pickup and Delivery card, callout, FAQ); fewer than 2 bags is billed as the 2 bag minimum. The app still reads an old "Under 2 bags" value from a cached page as 1 bag.
- Two new FAQ items: how payment works (card charged the minimum at booking and saved, extras charged at pickup, the price never goes down, cards only) and cancellations (full refund before a Linen Concierge accepts; after that and before pickup, all but the $10 late cancel fee; no cancel after pickup; no-show keeps the $10 fee and refunds the rest).
- Form: the button says "Continue to payment" ("Continuar al pago"), with a line under it: the card is charged $69.98 now ($87.48 with Rush), extras at pickup. On `{ ok: true, checkoutUrl }` the script saves the contact details and sends the browser to `checkoutUrl` (https only) with `window.location.assign`. If the app answers without a `checkoutUrl`, the old thank-you message is shown. `{ ok: false, errors }` handling, the Formspree fallback on network or server errors, and the plain form action (the app answers a non-JS POST with a 303 to Checkout) are unchanged. Coming back from Checkout with the Back button re-enables the button.
- The Linen Concierge section still says pay goes "straight to your bank account": that is the Linen Concierge's payout, not a customer payment method.
- Checks: `node scripts/check-i18n.mjs` passes (keys, English matches the page, no em dashes); the page script parses.

## 2026-12-17 | Branch app-backend-form | Out of area waitlist, unpaid balance block, payment FAQ

- Out of area: the card is not charged. When `/api/bookings` answers with `outOfArea === true` (status 200 or 422), the page does not go to Checkout. It shows "We don't serve your area yet" ("Todavía no damos servicio en su zona") with an email field, prefilled from the form, and a "Tell me when you expand" ("Avísenme cuando lleguen") button. That posts form fields `email`, `zip` (from the answer, else the form's ZIP) and `language` to `/api/waitlist` on the same app origin as the form's action. On success: "Thank you. We will email you when we serve your area." Errors use the existing red error style inside the box.
- Unpaid balance: `{ ok: false, errors: [{ field: "form", message }] }` is shown in the existing error box, at any status. A URL in a message becomes a link only when it starts with https://app.porchpickuplaundry.com or the form's app origin; other URLs stay plain text. A language switch keeps the link.
- Any `ok: false` answer with status 200 is now treated as a refusal, not a success.
- FAQ "How does payment work?": a declined extra charge is retried once a day for 3 days and new bookings are paused until the balance is paid; outside the service area the card is not charged and the visitor can join the list.
- Checks: `node scripts/check-i18n.mjs` passes. Playwright (Chromium) against the file with mocked app answers: out of area shows the box with the email prefilled and posts email, zip and language; the thank-you shows and the box switches to Spanish; the unpaid balance message links only the app URL, also after a language switch; a normal answer goes to `checkoutUrl`.

## 2026-12-17: New pricing (app LAUNCH_PLAN.md section 11), branch app-backend-form

- **Prices:** $17.99 per bag, with a $35.98 two-bag minimum. They are updated on the pricing cards, the page description, the FAQ, the booking form's payment note and the hosted booking note.
- **Rush:** now double the regular price. The Rush card shows $35.98 / bag, the minimum is $71.96, and the form wording changed from "+25 percent" to double price, in English and Spanish.
- **Linen Concierge section:** "You keep 90 percent of each order".
- **Checks:** `node scripts/check-i18n.mjs` OK, no em-dashes.

## 2026-12-17: Tips (app LAUNCH_PLAN.md section 12), branch app-backend-form

- **Linen Concierge section:** a new line, "**Keep 100% of your tips.** Every dollar a customer tips goes straight to your bank account." (Spanish: "**Quédese con el 100% de sus propinas.** Cada dólar de propina que deja un cliente va directo a su cuenta bancaria."). The new key is `runner.tips` (`data-i18n-html`).
- **Checks:** `node scripts/check-i18n.mjs` OK, no em-dashes.

## 2026-12-18: "My order" link at the top

- **Request:** Robert asked for a "My order" link at the top of the site, where customers sign in by email and see their orders.
- **What changed:** "My order" (Spanish "Mi pedido") now sits at the right of the navy top bar, visible on every screen size including phones (the nav links are in the menu on phones). It opens https://app.porchpickuplaundry.com/my-orders, and the existing app-link handling adds `?lang=` for the current language.
- **Checks:** `node scripts/check-i18n.mjs` passes.

## 2026-12-19: Waitlist until enough Linen Concierges are ready (Robert's launch rules 1 and 6)

- **Waitlist instead of payment:** on load the script asks the app `GET /api/booking-status`. When it answers `{ open: false }` (fewer Linen Concierges ready than the admin's setting), the pickup form and its "pay by card" line are hidden and a waitlist box shows Robert's text: "We're launching in your area soon. Porch Pickup Laundry isn't picking up at your address just yet. Leave your name, email and ZIP code and we'll email you the day we open near you. No payment is taken today." It takes name, email and ZIP and posts them to the app's `/api/waitlist` with `source=not_open`. After sending: "You're on the list. We'll email you as soon as pickups start in your area. Thank you for your interest in Porch Pickup Laundry." Spanish for both (keys `launch.*` in js/i18n.js).
- **If booking closes while the page is open:** the app answers a booking with `{ notOpen: true }` and charges nothing; the page then shows the same waitlist box, prefilled with the name, email and ZIP already typed.
- **If the status check cannot reach the app,** the form stays as it is; the app checks again on submit and never charges while booking is not open.
- **Out of area box:** now asks for name, email and ZIP (prefilled), posts `source=out_of_area`, and shows the same thank-you as above (`area.thanks` changed to Robert's text).
- **Formspree backup kept:** used only when the booking post cannot reach the app or the app answers with a server error, as before.
- **Checks:** `node scripts/check-i18n.mjs` OK, no em-dashes. The app's browser tests load this index.html (app repo, e2e/s21-launch-waitlist.spec.ts): closed shows the waitlist and stores the sign-up, the Spanish thank-you, a booking answered "not open" turns into the waitlist with nothing charged, out of area takes name, email and ZIP, and Formspree is used only when the app cannot be reached.
- **Deploy order:** this works only once the app with `/api/booking-status` is live; until then the status check fails quietly and the page books as before.

## 2026-12-19: What one bag is, and channel tracking (app LAUNCH_PLAN.md section 13)

- **What one bag is:** "One bag is a standard 13-gallon kitchen bag, tied closed." under the pricing callout (`pricing.bagDef`) and under the Number of Bags field (`form.bagDef`), Spanish "Una bolsa es una bolsa de cocina estándar de 13 galones, cerrada con un nudo." The FAQ answer's old "13 lb plastic garbage bag" sentence is replaced with the same definition (English and Spanish). No weights anywhere.
- **Channel tracking:** a visit that arrives with `?src=tag` (for example `?src=nextdoor`) keeps the tag for the visit (sessionStorage `pplc_src`, a new `?src` replaces it), cleaned like the app does (lowercase letters, digits and hyphens, 30 characters at most). js/i18n.js adds `src=tag` to every link into the app (with `lang`), and the page sends it as the form field `src` with bookings and waitlist sign-ups. The app stores it on waitlist sign-ups, applications and orders; no tag means "direct". Only the tag goes in a URL.
- **Safe before the app update:** the live app ignores a form field it does not know, so this can go live first; the tags are stored once the app with the `channel` column is live.
- **Checks:** `node scripts/check-i18n.mjs` OK, no em-dashes. App browser tests e2e/s22-channels.spec.ts load this page.

## 2026-12-19: Get found by AI assistants and search (app LAUNCH_PLAN.md section 14)

- **Facts pages:** new plain HTML pages, readable with no script: `/las-vegas-laundry-pickup-and-delivery/` (English, title "Laundry Pickup and Delivery in Las Vegas: Prices, Service Area and How It Works") and `/es/lavanderia-con-recogida-y-entrega-en-las-vegas/` (Spanish), each linking to the other (hreflang too). Short labeled sections: what it is, price and what one bag is (no weighing), same-day Rush, specialty items, turnaround, pickup and delivery, service area with the ZIP codes the app serves, how to book, payment and tips, status, earn with us (90% of every order plus 100% of tips, with the application link), contact (phone (702) 707-4919 and email), and a 10-question FAQ. Linked from the home page footer as "Service details" (Spanish "Detalles del servicio", which links to the Spanish page).
- **Built from the app's settings:** `scripts/build-facts.mjs` reads the app's `GET /api/public-facts` and writes both pages, `llms.txt`, `data/facts.json` and the home page's JSON-LD block. If the app cannot be reached it uses `data/facts.json` (the last values it gave), so the build never breaks the pages. `.github/workflows/build-facts.yml` runs it daily (6:17 AM Las Vegas time) and by hand, commits only when something changed, asks GitHub Pages to publish and tells IndexNow. Until the app with `/api/public-facts` is live, the values in data/facts.json were read from the live settings by hand (2026-12-19).
- **Status line:** "Opening soon. Join the waitlist." (or "Booking is open. Book a pickup online.") from the last known state; a small script refreshes it from the app's `/api/booking-status`, the same check the booking form makes. The script also keeps the visit's `?src` tag for links into the app.
- **Structured facts (JSON-LD):** LocalBusiness (also DryCleaningOrLaundry) with an OfferCatalog (bag price, Rush bag price, each specialty item) on the home page and both facts pages; FAQPage on the facts pages, the same text as the visible FAQ. areaServed (the four cities) only: no street address, no reviews, ratings or awards.
- **Crawlers:** `robots.txt` allows everyone and names Googlebot, Bingbot, OAI-SearchBot, GPTBot, ChatGPT-User, ClaudeBot, Claude-SearchBot, PerplexityBot, Google-Extended and Applebot, plus both sitemaps (this site's and the app's). `sitemap.xml` lists the home page, both facts pages and llms.txt; the Linen Concierge page, My order and the legal pages are on app.porchpickuplaundry.com, in its own sitemap. `llms.txt`: the same facts as plain text with links. IndexNow key file `11e87ac9512805706fc47ba2591db82a.txt` (public by design).
- **Home page tags:** canonical link and Open Graph tags (the logo as the image). The phone number is now in the footer too (Robert gave it in section 14).
- **Checks:** `node scripts/check-i18n.mjs` OK, no em-dashes. App browser tests e2e/s23-findability.spec.ts: the facts pages load with JavaScript off, show the current prices, the JSON-LD parses and matches the visible text, a price change in Settings reaches the page on the next build, an unreachable app keeps the last facts, the published pages equal the build output, and the home page, robots.txt and sitemap.xml checks.

## 2026-12-20 | main | Section 15: search ranking (app LAUNCH_PLAN.md, from Robert)

- Every page is now built from the app's settings by `node scripts/build-facts.mjs` (modules in `scripts/site/`): the home page in English (`/`) and Spanish (`/es/`) from `templates/index.html` and `templates/i18n.js`, the facts pages, four city pages (English and Spanish), wash and fold (English and Spanish), same-day Rush, comforters and bedding, Airbnb hosts, small businesses, the Linen Concierge page (English and Spanish), six guides (`content/guides/*.md`), a guides index, `404.html`, `sitemap.xml` with last change dates (`data/lastmod.json`) and `llms.txt`. No price is typed anywhere: a price changed in admin Settings reaches every page on the next daily build. Do not edit the built files by hand.
- Home page: Robert's title (63 characters, kept as given), one H1, the booking or waitlist form right after the first screen, H2s in Robert's order (how it works, pricing, same-day Rush, service area, FAQ, become a Linen Concierge), with "Why Porch Pickup" and the business section between, as before.
- Removed business offers the app does not have and settings do not price ("From $12-$20 per bed set", weekly contracts, dedicated routes, custom quotes). Replaced with the honest per-bag service and the email address. Listed in SEO_NOTES.md so Robert can restore them if true.
- No neighborhood pages: nothing true and different to say yet; the neighborhoods are sections with their ZIPs on the city pages. Reasons in SEO_NOTES.md.
- Fonts self-hosted and preloaded (`fonts/`), logo images in WebP (`images/`), gold text darkened where it sat on a light background (contrast), footer headings are h3 (heading order).
- The in-page language switch stays on both home pages (the app tests use it). `/es/` is also a real Spanish page with its own canonical and hreflang.
- The daily Action now commits every built file (`git add -A`), checks the translations, and sends every sitemap address to IndexNow (`scripts/indexnow.mjs`).
- `google52a8a4460b8acba3.html` untouched and kept out of the sitemap.
- The Spanish text needs a native speaker's review (SEO_NOTES.md).

## 2026-12-20 | main | Section 17: Spanish review fixes and one display bug (app LAUNCH_PLAN.md)
- **Display bug:** the Las Vegas city page (English and Spanish) printed `<span class="zips">...</span>` as text, because that paragraph is plain text that the build escapes. The span is gone; the ZIP list is plain text. All 8 city pages and every other built page were checked.
- **Build check:** `checkPage` now fails the build if the visible text of any page (tags, scripts, styles and comments removed, entities decoded) contains `<span`, `</` or `&lt;`.
- **Linen Concierge pages** (English and Spanish): the customer booking status line and customer price line are replaced, top and bottom, by the apply button ("Apply to be a Linen Concierge" / "Envíe su solicitud para ser Linen Concierge"). They have no `data-booking-status`, so the status script never puts the waitlist line back.
- **Spanish wording:** Rush on the home page "¿La necesita el mismo día?" (English "Need it back the same day?"); stat tile "Sin fragancia" with "Detergente sin fragancia, sin toallitas para secadora"; "Su ropa doblada pareja y separada por tipo de prenda..."; Concierge page "Cómo recibe su pago", "Envíe su solicitud" (heading, button, step 1, FAQ "¿Cómo envío mi solicitud?"); "fuera de los límites de la ciudad" in place of "no incorporada(s)". The Spanish facts page button and FAQ answer use "Envíe su solicitud" too.
- **Same pattern, wash and fold pages:** the Rush heading is "Servicio urgente el mismo día" / "Same-day Rush service" and the paragraph no longer repeats the question.
