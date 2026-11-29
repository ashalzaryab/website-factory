# Niche profiles (optimize Phase 3, and the category in SEARCH.md)

Pick one profile per site and write its name in SEARCH.md "Site category". A business that spans two (a cafe that hosts gigs) takes the profile of its main money action and borrows named items from the second, listed in SEARCH.md.

Schema rules for every profile (seo-technical.md section 7):
- Only types behind a feature in Google's current gallery (https://developers.google.com/search/docs/appearance/structured-data/search-gallery, last updated 2026-10-16, read 2026-11-28), each with the most specific schema.org subtype. Subtype names below were checked against the schema.org type list (`schemaorg-current-https-types.csv`, fetched 2026-11-28).
- Organization or the LocalBusiness subtype goes on home or about only. BreadcrumbList on pages two levels deep. Article (or BlogPosting) only on real posts with a named author.
- Never FAQPage, never HowTo, never review or aggregateRating about the business itself, never a value not visible on the page.
- schema.org's `Attorney` and the general `ProfessionalService` type are deprecated there; do not use them.
- Before marking up any type, read its Google page for the required properties at that date. Where this file says "check required properties", the requirement was not read for this file.

Each profile: schema, expected pages, trust signals, conversions, traps. "Expected pages" feed site-brief [page-set.md](../../site-brief/references/page-set.md); a page is only built when the client has the facts for it.

## 1. Local service trade (roofing, HVAC, plumbing, electrical, cleaning)
- **Schema:** LocalBusiness as the most specific subtype, for example `RoofingContractor`, `HVACBusiness`, `Plumber`, `Electrician` (all under `HomeAndConstructionBusiness`); an array when the business is several (`["Plumber", "HVACBusiness"]`). `areaServed` for a service-area business. Service pages carry BreadcrumbList only; `Service` has no Google feature, so it adds nothing and is skipped.
- **Expected pages:** home; one page per service the client actually sells; service area (one page, real towns named, see location rule in SEARCH.md); about with the real crew; jobs gallery or case studies with real photos; pricing or "how pricing works"; contact; emergency page only if the client really answers out of hours.
- **Trust signals:** licence numbers and the issuing body, insurance (type and cover, if the client allows it shown), years trading only if supplied in writing, named owner and crew with real photos, real job photos with the town, warranties in the client's words, manufacturer accreditations the client can prove, service area, price ranges or "from" figures.
- **Conversions:** call (click-to-call visible on mobile without scrolling), quote form with photo upload where the trade needs it, emergency call line.
- **Traps:** town pages generated from a list (spam policy; SEARCH.md location rule); stock photos of "our team"; "24/7" unless true; "licensed and insured" without the numbers; review stars about the business in markup.

## 2. Clinic or health practice (physio, dental, GP, therapy, aesthetics)
- **Schema:** LocalBusiness subtype under `MedicalBusiness`, for example `Physiotherapy`, `Dentist`, `MedicalClinic`, `Physician`. Practitioner pages: ProfilePage with a `Person` main entity only where the page is about that one person (check required properties on Google's Profile page doc).
- **Expected pages:** home; one page per condition or treatment group the clinic treats (not one per symptom keyword); practitioners with qualifications; first visit (what happens, how long, what to bring); fees and insurance or funding accepted; booking; contact and access (parking, step-free).
- **Trust signals:** each practitioner's name, registration body and number, qualifications, photo; clinical governance or memberships the client can prove; prices per appointment type; cancellation policy; accessibility.
- **Conversions:** online booking (the client's existing booking tool, embedded behind a facade), call, enquiry form (no health details in an open form; secure gate rules).
- **Traps:** every clinical claim sourced; advice pages carry a named qualified author or reviewer and a review date; no outcome promises ("pain-free in 3 sessions"); no before-and-after images without consent and the regulator's rules for that country; no testimonials that imply guaranteed results.

## 3. Restaurant or cafe
- **Schema:** `Restaurant`, `CafeOrCoffeeShop`, `Bakery` or `BarOrPub` (under `FoodEstablishment`), with `servesCuisine`, `menu` (a URL to the HTML menu), `openingHoursSpecification` and `priceRange`. The Restaurant carousel is limited access with a small set of providers; do not plan on it.
- **Expected pages:** home with hours and location one tap away from the first screen (a compact "Open today until 3" link in the header, or the section right after the hero), never as a strip across the hero (08-taste rule 2); menu as real HTML text (not only a PDF or image); booking; private dining or events if offered; about (the people, the sourcing story if true); contact and directions.
- **Trust signals:** real food and room photos, current menu with prices, hours including holidays, dietary and allergen information in the client's words, hygiene rating where the country publishes one and the client agrees.
- **Conversions:** table booking (the client's booking tool), call, directions, order online through the client's existing platform.
- **Traps:** menu only as an image; stale hours (one data file, local.md); stock food photos; "best in town" claims.

## 4. Professional services (law, accounting, agency, consultancy)
- **Schema:** law firm `LegalService`; accountant `AccountingService`; an agency or consultancy with a public office the most specific LocalBusiness subtype that fits, otherwise `Organization`. People pages: ProfilePage with `Person` (check required properties). Articles: `Article` with a named author.
- **Expected pages:** home; one page per practice area or service; people with credentials; how engagements work and what they cost (fixed fees, ranges or "how pricing works"); case studies or matters the client may publish; insights only under the page-set blog rule; contact.
- **Trust signals:** named professionals with their admission, registration or chartered status and the issuing body; regulator disclosures the profession requires; real case studies with client permission; fee structure.
- **Conversions:** consultation booking, enquiry form, call.
- **Traps:** legal and finance advice pages need a named qualified author or reviewer, sources and a date; no outcome promises ("we win"); no client logos without permission; regulator rules on advertising (the client's compliance person confirms; the factory gives no legal sign-off).

## 5. Ecommerce
- **Schema:** `Organization` subtype `OnlineStore` on home or about, with `hasMerchantReturnPolicy` and `hasShippingService` where the client has them (Organization recommended properties). `Product` with `offers` on product pages (check the required properties on Google's Product and merchant listing pages). Review snippet on a product only from real customer reviews collected on the store, visible on the page.
- **Expected pages:** home; category pages; product pages with real photos, price, stock and delivery; delivery and returns; size or fit guides where relevant; about; contact; legal pages for distance selling in the client's country.
- **Trust signals:** clear prices including tax rules for the market, delivery cost and time, returns policy, real product photos, real customer reviews with their source, company details and contact.
- **Conversions:** purchase (through a commerce platform; tiers.md says a real shop belongs on one), add to basket, newsletter only with a real backend.
- **Traps:** a hand-built cart (admin-gate tier D); manufacturer copy pasted on every product (commodity text); review markup on products that were never reviewed; Merchant Center feed promised but not set up (Google's generative AI guide points stores to Merchant Center; that is a client account task in HANDOVER.md).

## 6. SaaS or app
- **Schema:** `Organization` on home; `SoftwareApplication`, `WebApplication` or `MobileApplication` for the product only after reading Google's Software app page for its required properties; if those require ratings the client does not have, skip the type rather than invent them. Articles: `Article` with a named author.
- **Expected pages:** home; one page per job the product does (not per feature); pricing with real plans; integrations the product truly supports; security and data handling; docs or help where they exist; customers or case studies with permission; changelog if it is kept; contact or demo.
- **Trust signals:** real plan prices, a security page in the client's words, named team, real customers with permission, uptime or certifications only with a public source.
- **Conversions:** sign-up or free trial, demo booking, contact sales.
- **Traps:** invented customer logos and metrics (honesty rules 1 and 3); "AI-powered" claims the product cannot show; one landing page per competitor keyword with thin content.

## 7. Personal brand or portfolio
- **Schema:** ProfilePage with a `Person` main entity on the about or home page (check required properties); `Article` on real posts; `VideoObject` for hosted talks or reels shown on the page.
- **Expected pages:** home; work or projects with real images and the person's role in each; about with a real photo and history; services or "work with me" with how pricing works; writing only under the page-set blog rule; contact.
- **Trust signals:** real work with clients named only with permission, the person's actual role, links to public profiles (`sameAs`), talks and press with sources.
- **Conversions:** enquiry form, booking a call, email.
- **Traps:** inflating a team member's role into the person's own; testimonials without permission; a blog with no cadence.

## 8. Venue or events
- **Schema:** the venue as `EventVenue`, `MusicVenue` or the LocalBusiness subtype that fits its business (a pub with gigs is `BarOrPub`); `Event` on each event page with date, location and offers (check required properties on Google's Event page; a cancelled or moved event updates its status).
- **Expected pages:** home with what is on next; one page per upcoming event; spaces for hire with capacity and real photos; packages and pricing; getting there and accessibility; about; contact.
- **Trust signals:** real photos of the spaces in use, capacities, accessibility details, prices or package ranges, licences the venue holds (alcohol, music) where the client wants them shown.
- **Conversions:** ticket purchase (the client's ticketing platform), hire enquiry, call.
- **Traps:** past events left with Event markup as if upcoming; capacities the client has not confirmed; stock party photos.

## Using a profile in Phase 3
1. Read the profile and page-set.md, then the SEARCH.md page map.
2. For each primary phrase, record what ranks (search skill Part 1b at the Page map step; re-checked at optimize Phase 3 a) and tick which expected pages and trust signals the ranking pages show.
3. The gap list names each new (since the search skill's Part 1) missing page, section, fact or trust signal and where it was observed (a URL from step 2). The owner approves; only client-supplied facts fill it.
