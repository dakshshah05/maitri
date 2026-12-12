# Maitri — Homemade with love

Website for Maitri, Neetu Shah’s homemade vegetarian food brand. Built with React 19, Vite, TypeScript and Motion. It is a static site: no backend, accounts or API keys. Orders are sent to Neetu as a prefilled WhatsApp message.

## What’s on the site

| Page | Address | What it does |
| --- | --- | --- |
| Home | `/` | Hero, flip-book menu (with an “All dishes” grid view), ready-to-eat products, weekend specials, Neetu’s story, gallery, contact |
| Cake designer | `/cake` | Pick size, flavour, design and extras, see a live drawing of the cake and an estimated price, then add it to the cart |
| Ready-to-eat guide | `/guide/<product>` | How much water to add (with a pack calculator), how long to keep it covered (with a timer that buzzes), steps, storage and shelf life. QR stickers point here |
| All guides | `/guide` | Every ready-to-eat guide |
| QR stickers | `/qr-stickers` | Printable round stickers with a QR code for each ready-to-eat product, plus PNG downloads |

Only ready-to-eat products have a guide and a sticker. Right now that is **Ready-to-eat Poha** (`/guide/poha`).

## Printing the QR stickers

1. Deploy the site and open `https://<your-domain>/qr-stickers`.
2. Check the **Website address** box shows your live domain. Codes made on `localhost` only work on your own computer.
3. Pick a size (5–6 cm works well) and number of copies, then **Print stickers**. Or download a PNG per dish for a print shop.

Each code opens `/guide/<dish>?src=qr`, which greets the customer with a thank-you note.

## Run locally

Node.js 22.12+ and npm.

```sh
npm ci
npm run dev        # http://127.0.0.1:5173
npm test           # cart maths and menu/cart consistency
npm run lint
npm run build      # outputs dist/
```

## Editing content

- **Dishes and prices shown on the menu:** `src/data.ts` (`products`).
- **Adding a ready-to-eat product:** add it to `products` with `kind: 'ready'` and a `guide` (water per pack in ml, resting minutes, steps; give the resting step a `timerSeconds`), plus a cart option in `cart-model.ts`. It then appears in the book, the Ready to eat section, the guides page and the sticker sheet automatically. Without a photo it shows an illustrated Maitri pack.
- **Poha quantities:** 150 ml boiling water a pack and 5 minutes covered are placeholders. Confirm them with Neetu and edit the `poha` entry.
- **Cart prices and options:** `src/cart-model.ts` (`cartProducts`). Keep these in step with `priceLabel` in `data.ts`. A test fails if a menu dish points at a cart option that doesn’t exist.
- **Phone, WhatsApp, Instagram:** `business` in `src/data.ts`.
- **Logo:** source in `brand/maitri-logo-original.webp`. Run `node scripts/prepare-logo.mjs` to regenerate the cut-out logo sizes, favicon, app icon and share image.
- **Food photos:** `node scripts/prepare-images.mjs <folder>` with `hero.png`, `theple.png`, etc. The current food photos are AI-generated illustrations. Replace them with real product photos when available.

## Cart behaviour

- Quantities are whole numbers from 1 to 99 per option. Adding more than 99 caps at 99.
- The cart is saved in the browser (and synced across tabs). Bad saved data is ignored.
- Subtotal includes only fixed-price items. Poha and sabzi (price on WhatsApp) are listed but left out of the subtotal, and the message says so.
- Custom cakes are separate lines with all their details. Their price is shown as an estimate range, and when the cart also has fixed-price items it shows an estimated total. Identical cakes merge; at most 10 of one cake.
- The WhatsApp message lists each item, quantity, line price, subtotal, the customer’s name and note. Nothing is charged on the site.

## Cake prices (estimates)

All cake prices live in `src/cake-model.ts`. Change a number there and the designer, cart and WhatsApp message all update. The current figures are estimates for Neetu to adjust.

| Size | Serves | Estimate |
| --- | --- | --- |
| ½ kg | 4–6 | ₹300–400 |
| 1 kg | 8–10 | ₹550–700 |
| 1½ kg | 12–15 | ₹800–1,000 |
| 2 kg | 16–20 | ₹1,050–1,300 |
| 3 kg | 25–30 | ₹1,550–1,900 |

**Flavour, extra per kg:** Vanilla and Chocolate included · Pineapple and Butterscotch +₹50 · Black Forest and Mango +₹100 · Red Velvet and Chocolate Truffle +₹150 · Rasmalai +₹200

**Design:** Simple included (1 day’s notice) · Decorated +₹150–300 (2 days) · Theme or custom +₹500–1,200 (3 days)

**Extras:** Happy Birthday topper ₹50–100 · Custom name topper ₹150–250 · Edible photo print ₹200–350 · Fondant figures ₹150–300 each (up to 5) · Candles ₹20–40 · Sparkler candles ₹60–100 each (up to 4) · Message on the cake free

The customer must pick a date at least the design’s notice period away. For anything urgent they use “Just ask Neetu about this cake”.

## Design

Colours come from the logo: kumkum maroon `#7E1A1F`, wine `#3B0A0F`, cream `#FBF2E2`, haldi gold `#C8922F`, with leaf green only for the veg mark. Type is Fraunces (headings), DM Sans (text) and Caveat for Neetu’s handwritten notes.

Effects: logo loader, cursor ring with a gold trail (mouse only), magnetic buttons, word-by-word headline reveal, layered hero parallax with 3D tilt, infinite dish marquee, 3D page-turning menu book, tilt cards in a bento grid, scroll zoom, stacked weekend cards, parallax story, a draggable 3D photo ring, glass header and cart drawer. Everything respects “reduce motion” settings, and touch devices get native scrolling with swipe-to-turn pages.

## Deploying

**Vercel:** import the GitHub repo, choose the Vite preset, build `npm run build`, output `dist`. `vercel.json` sends every page address to the app so QR links work.

**Netlify:** same build settings. `public/_redirects` handles page addresses.

After choosing a domain, add `<link rel="canonical">` and an absolute `og:url` / `og:image` in `index.html`.
