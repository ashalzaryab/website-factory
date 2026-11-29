# Owed facts: never shown as example values, always on the owner's list

A fact the client has not supplied yet (address, phone, email, hours, prices, names, numbers, a review, a photo credit) is an **owed fact**. It is never filled with an example value on the page ("12 Example Street", "000 000 0000", "Closed today, for example"): a visitor reads an example as the truth, and a forgotten one ships. Instead it is stored as owed, production hides whatever needs it, and the session reminds the owner of every one until it is supplied or the owner decides to launch without it.

## 1. The helper (copy into the site at Build)
```ts
// lib/site/owed.ts: a fact the client still owes. Production renders nothing in its place; `next dev` shows a marker.
export type Owed = { readonly owed: string; readonly ask: string };
export const owed = (what: string, ask = "the client"): Owed => ({ owed: what, ask });
export const isOwed = (v: unknown): v is Owed => typeof v === "object" && v !== null && "owed" in v;
export const showOwed = process.env.NODE_ENV !== "production";
```
```tsx
// components/site/fact.tsx: renders a fact, or nothing in production when it is still owed.
import type { ReactNode } from "react";
import { isOwed, showOwed, type Owed } from "@/lib/site/owed";
export function Fact<T>({ value, children }: { value: T; children: (v: Exclude<T, Owed>) => ReactNode }) {
  if (!isOwed(value)) return <>{children(value as Exclude<T, Owed>)}</>;
  return showOwed ? <span data-owed className="rounded border border-dashed px-1 text-xs">Owed: {value.owed}</span> : null;
}
```
In the data file: `phone: owed("phone number", "the client")`, typed `string | Owed`. Every place that shows the fact goes through `<Fact value={business.phone}>{(p) => <a href={`tel:${p}`}>{p}</a>}</Fact>`.

## 2. Rules
- **Hide what depends on it.** A line, link or card that only exists to show an owed fact is not rendered in production. A section that cannot stand without it (a map with no address, a price list with no prices) is hidden too, and the layout still reads whole without it (check at 375 and 1440 in a production build).
- **Never in structured data, metadata or links.** JSON-LD, titles, descriptions, `tel:`, `mailto:` and map links skip owed values (filter with `isOwed` in lib/seo/schema.tsx and in every metadata export).
- **Drawings and films** never letter an owed fact into the art.
- **Not for copy the factory writes.** Headlines and body copy from STORY.md are real copy, not owed facts. A claim without a source is cut, not marked owed (07-honesty).
- **The marker is for development only.** `next dev` shows "Owed: phone number" so the owner sees the gap while working; any production build (preview or live) shows nothing. template-text.mjs fails a page that shows "Owed:".

## 3. The reminder
`node <plugin>/skills/verify-site/scripts/owed-facts.mjs <site>` lists every `owed(...)` call (what, who to ask, file:line) and every old-style `LAUNCH NOTE` comment still holding an example value.
- **At every STOP** and in the **end-of-session report**, paste its list under "What the owner owes".
- **BRIEF.md "Still owed by the owner"** carries the same items.
- **At Launch:** `owed-facts.mjs <site> --launch` must exit 0: every owed fact supplied, or written in BRIEF.md "Owner decisions" as `Launch without: <what>` with the date and the owner's words (the element stays hidden). An old-style LAUNCH NOTE placeholder fails until converted.
