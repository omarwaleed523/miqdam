# MIQDAM

Perfume store for Egypt, in Arabic and English, built for phones first. Next.js 16, Postgres, cash on delivery.

One idea runs the whole design: every perfume has a boldness from 1 to 10. Bolder means heavier letters and a bigger gold disc, on grounds that go from grey to black to gold. The lettering and the star pattern come from the real label.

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
| Grounds and gold disc per boldness | `lib/bold.ts` and `tools/bottle.py` (a test checks that they match) |
| Colours and motion | `app/globals.css` |

## Bottle pictures

The bottles are 3D renders, not photos. The front label is redrawn from a photo of the real one in `tools/label.html`. To render again:

```
pip install bpy==5.2.6 pillow                      # Python 3.13
node tools/labels.mjs                              # the ten labels, needs Chrome
python tools/bottle.py still renders/still         # 10 front views
python tools/bottle.py spin renders/spin           # 13 angles of each
python tools/bottle.py scene renders/scene trio,vials,macro,og
python tools/pack.py renders public/b
```

Run one render at a time: two at once can fill the graphics memory. `node tools/girih.mjs` draws the star pattern, `public/girih.svg`. `public/b/og.jpg` (the link preview) is the `og` render with the name added by hand.
To use real photos instead, save them under the same names in `public/b`.
