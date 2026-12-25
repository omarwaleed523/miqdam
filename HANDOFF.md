# MIQDAM: handoff

Bilingual perfume store (Arabic and English) with guest checkout, order tracking and an admin page. It started as a copy of the backend of `nafas-perfumes`; the design, products and pictures are new. The NAFAS store is separate and was not changed.

## Placeholders: replace before advertising

- [ ] **Perfumes**: only Wild Dates is real, and its notes, text and boldness (8) are guesses. The other nine are invented (`lib/catalog.ts`)
- [ ] **"Inspired by Khamrah"**: printed on the label and shown on the site. Khamrah is another company's product name, so get advice before advertising with it
- [ ] **Prices and offers**: 190 (10ml), 750 (80ml), three for 1,950, five testers for 450, free delivery over 1,500
- [ ] **Delivery fees and times**: 60 / 75 / 95 EGP, 2 to 5 working days
- [ ] **Returns**: 14 days unopened, damaged items replaced free (`components/faq.tsx`)
- [ ] **Bottle**: 3D renders based on photos. The label is redrawn from a photo, not from the print file. The cap, the 10ml bottle and the 5ml testers are guesses
- [ ] **Name**: check the trademark register and Instagram for MIQDAM / مقدام

## Optional, off until set in Vercel

- InstaPay: `INSTAPAY_ADDRESS`
- Cards through Paymob: the four `PAYMOB_*` keys. Use test keys first. Never tested against Paymob itself
- Own domain: set `SITE_URL` after adding it

## How the design works

- `boldVars(1..10)` in `lib/bold.ts` sets the ground, disc size and letter weight. Everything visual reads those.
- `Flask` (`components/spin.tsx`) draws disc and bottle. While it turns, it shows frames on a canvas; at rest, the sharp still.
- `Inked` (`components/ui.tsx`) prints lettering twice, so it is black exactly where the gold disc passes behind it.
- Lettering: Bodoni Moda for scents and headings, Cinzel only for the name MIQDAM, Alexandria for Arabic and body text.
- `components/hero.tsx` is the dial. Touch is read from the finger position; the hidden slider serves the keyboard and screen readers.
- Nothing may get in the way of scrolling: no pinned sections, nothing that plays by itself, and a finger on a bottle scrolls the page. The "Turn it" button turns the bottle.
- Each perfume needs its own boldness from 1 to 10. More than 10 perfumes needs a change in `lib/bold.ts` and new pictures.
- First visit: Arabic if the phone is set to Arabic, otherwise English.

## Things to know

- Prices are always recalculated on the server. The cart lives in the browser.
- Order numbers look like `MQ-XXXXXXXX`. An order page only opens with its private link.
- In admin, only cancelled orders without a payment can be deleted.
- Nobody is alerted about new orders: check `/admin`.
- Keep TypeScript on 5.x.
