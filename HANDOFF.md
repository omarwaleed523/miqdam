# MIQDAM: handoff

Bilingual perfume store (Arabic and English) with guest checkout, order tracking and an admin page. It started as a copy of the backend of `nafas-perfumes`; the design, products and pictures are new. The NAFAS store is separate and was not changed.

## Placeholders: replace before advertising

- [ ] **Perfumes**: only Wild Dates is real, and its notes, text and boldness (8) are guesses. The other nine are invented (`lib/catalog.ts`)
- [ ] **"Inspired by Khamrah"**: printed on the label and shown on the site. Khamrah is another company's product name, so get advice before advertising with it
- [ ] **Prices and offers**: 190 (10ml), 750 (80ml), three for 1,950, five testers for 450, free delivery over 1,500
- [ ] **Delivery fees and times**: 60 / 75 / 95 EGP, 2 to 5 working days
- [ ] **Returns**: 14 days unopened, damaged items replaced free (`components/faq.tsx`)
- [ ] **Bottle**: 3D renders based on photos. The label is redrawn from a photo, not from the print file. The cap, the sprayer under it, the 10ml bottle and the 5ml testers are guesses. The 10ml size shows the 80ml picture
- [ ] **Name**: check the trademark register and Instagram for MIQDAM / مقدام

## Optional, off until set in Vercel

- InstaPay: `INSTAPAY_ADDRESS`
- Cards through Paymob: the four `PAYMOB_*` keys. Use test keys first. Never tested against Paymob itself
- Own domain: set `SITE_URL` after adding it

## How the design works

- **Boldness is light.** The pictures go from a dark room (1) to full light (10). The slider on the first screen (`components/hero.tsx`) turns the bottle half a turn per step into the next perfume, and the light comes up with it: 15 pictures per step in `public/b/r` (phones) and `public/b/rw` (large screens). At rest the sharp picture shows.
- **One typeface**, Fustat, for Arabic and English. The logo is the lettering of the label, drawn as a shape in `components/ui.tsx`.
- **One accent.** Gold is only light in a picture, or something you can press or have chosen. Keep one gold button per screen. No other colours.
- **The bottle opens while you scroll past it** (`components/open.tsx`, 71 pictures in `public/b/o` and `public/b/ow`). On phones the page never holds for it. On large screens the picture stays in place for one extra screen. Every fourth picture loads quietly after the first screen, the rest once the section comes near; with reduced motion or data saver on, one still picture shows instead.
- Nothing may get in the way of scrolling: no pinned sections on phones, nothing that plays by itself, no pop-ups. Touch on the slider is read from the finger position; the hidden slider serves the keyboard and screen readers.
- Each perfume needs its own boldness from 1 to 10 and four pictures (see `README.md`). More than 10 perfumes needs changes in `components/hero.tsx` and new pictures.
- Lists run from bold to quiet, so the brightest pictures come first (`BOLDEST` in `lib/catalog.ts`).
- First visit: Arabic if the phone is set to Arabic, otherwise English.

## Things to know

- Prices are always recalculated on the server. The cart lives in the browser.
- Order numbers look like `MQ-XXXXXXXX`. An order page only opens with its private link.
- In admin, only cancelled orders without a payment can be deleted.
- Nobody is alerted about new orders: check `/admin`.
- Keep TypeScript on 5.x.
