# Local and off-site pack (optimize Phase 4)

Runs for any site whose SEARCH.md says customers are in one location or a service area. Skipped for national, international or online-only sites, with the reason in CHECKLIST.md.

Sources: Google LocalBusiness structured data page (https://developers.google.com/search/docs/appearance/structured-data/local-business, last updated 2026-09-08, read 2026-11-28); Google's generative AI guide (local businesses: use Google Business Profile). The Business Profile help pages themselves were not read for this file: the client's tasks below say what to do, and the client follows Google's own current screens.

## 1. One business data file
`lib/site/business.ts` holds name, address, phone, email, hours, service area, price range and geo, and is the only place they are written. The footer, the contact page, click-to-call, the map facade and the JSON-LD all import it, so they cannot drift.
```ts
// lib/site/business.ts: every value from BRIEF.md or a written client message; unknowns are owed("...") values (build-site owed-facts.md), never example values
export const business = {
  name: "<exactly as on the Business Profile>",
  telephone: "+<country><number>", // E.164, also used for tel: links
  email: "<address>",
  address: { streetAddress: "", addressLocality: "", addressRegion: "", postalCode: "", addressCountry: "" },
  geo: owed("map coordinates, latitude and longitude", "the client"), // replaced by { latitude, longitude } with 5 or more decimals
  hours: [{ days: ["Monday", "Tuesday"], opens: "08:00:00", closes: "17:00:00" }],
  areaServed: ["<town the client named>"],
  priceRange: "", // under 100 characters
} as const;
```
- Name, address, phone and hours must match the Google Business Profile character for character. Ask the owner to confirm each against the live profile and record the answer, with the date, in BRIEF.md "Owner decisions". A business that does not show its address on the profile (a service-area business) does not show it on the site either.
- Hours: 24 hours is opens "00:00:00" closes "23:59:00"; closed all day is both "00:00:00"; holiday hours use `validFrom` and `validThrough`.

## 2. On the page
- `tel:` and `mailto:` links from the data file. A click-to-call control visible on a 375 px phone without scrolling, as a call button in the header or the mobile menu bar, never an address, hours and phone strip in the hero (08-taste rule 2) (check: in Playwright at 375x812, the tel: link's bounding box bottom is inside the first viewport).
- A map behind a facade: a static image of the map area (with its licence recorded, or a drawn map from DNA.md) plus a button that creates the embed iframe on click, and a plain "Get directions" link to the map provider with the address. No map iframe on first load.
- Address in the footer as text (`<address>` element), not only inside an image or map.

## 3. HANDOVER.md "Getting found" (client tasks only the client can do)
The search skill's Part 4 writes this section into the site's HANDOVER.md, in plain words, from docs/search/OFFSITE.md (its Business Profile, reviews, directories and local links steps carry Google's current guideline sources). At least:
- Claim and verify the Google Business Profile in the client's own Google account (never the factory's).
- Choose the most accurate primary category; add only the secondary categories that are true.
- Fill services, hours (including holidays), service area, and real photos of the place, the team and the work.
- Reviews: ask real customers after a finished job, with a link to the profile; never offer anything in exchange for a Google review (Google strictly prohibits incentives, search skill Part 4), and never ask only the happy customers; never write or buy reviews (page-set.md, reviews and the legal note). Reply to every review, good or bad, briefly and in the business's voice.
- Keep name, address and phone identical everywhere they appear (directories, social profiles, invoices).
- Add the site to Google Search Console and Bing Webmaster Tools in the client's own accounts and submit `https://<domain>/sitemap.xml` in both.
- What to expect: a new site usually takes weeks to appear in search; nothing here promises any position, and the factory never will.

## 4. OWNERSHIP.md rows
Add one row each, owned by the client, with who has access and the date checked: Google Search Console, Bing Webmaster Tools, Google Business Profile, analytics. Each is created by the client or in the client's name (handover skill point 1).

## 5. Check (feeds gates 5 and 6)
- `grep` the built HTML for the phone number in every format: only the formats generated from the data file appear.
- The JSON-LD values equal the footer and contact text (seo-technical.md section 7 validation).
- The owner's confirmation against the live Business Profile is recorded; without it the row in CHECKLIST.md stays "in progress".
