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
