# MIQDAM

Perfume store for Egypt, in Arabic and English, built for phones first. Next.js 16, Postgres, cash on delivery.

One idea runs the whole design: every perfume has a boldness from 1 to 10, and boldness is light. The bottles stand in front of a carved screen with the star of the real label. At 1 the room is dark; at 10 the light behind the screen is fully on.

## Run it

```
npm install
npm run dev      # http://localhost:3000, with a local database in .data
npm test
npm run build
```

Settings are listed in `.env.example`. Without `ADMIN_PASSWORD` the page at `/admin` stays closed.

## Change things

| What | Where |
| --- | --- |
| Perfumes, prices, sets, delivery fees | `lib/catalog.ts` |
| Order steps, delivery and returns answers | `components/faq.tsx` |
| Quiz questions | `app/quiz/page.tsx` |
| Colours, type and motion | `app/globals.css` |

## Bottle pictures

The bottles are 3D renders, not photos. The front label is redrawn from a photo of the real one in `tools/label.html`. To render again:

```
pip install bpy==5.2.6 numpy pillow opencv-python-headless    # Python 3.13
node tools/labels.mjs                                          # the ten labels and the star pattern, needs Chrome
python tools/bottle.py scene raw 1,2,3,4,5,6,7,8,9,10 80       # the ten rooms, for phones
python tools/bottle.py scene raw 1,2,3,4,5,6,7,8,9,10 80 wide  # the same for large screens
python tools/bottle.py close raw 1,2,3,4,5,6,7,8,9,10 80       # the labels up close
python tools/bottle.py sets raw trio,vials,door,wdoor,og 96
python tools/bottle.py open raw all 48                         # the 71 pictures of the bottle that opens while you scroll
python tools/bottle.py open raw all 48 wide
python tools/bottle.py turn raw all 32                         # what the slider shows between two perfumes
python tools/bottle.py turn raw all 32 wide
python tools/pack.py raw public/b                              # glow, film look, spray, and the web sizes
```

Run one render at a time: two at once can fill the graphics memory. `node tools/girih.mjs` draws the star pattern, `public/girih.svg`. The picture for shared links, `public/b/og.jpg`, is a 1200 x 630 screenshot of `tools/og.html`.

To use real photos instead, save them in `public/b` under the same names, by boldness: `s8.webp` (tall), `t8.webp` (the same, small), `w8.webp` (wide), `c8.webp` (label up close). The turning and opening pictures (`r`, `rw`, `o`, `ow`) need the 3D bottle or a turntable.
