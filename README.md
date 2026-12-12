# Maitri — Homemade with love

Website for Maitri, Neetu Shah’s homemade vegetarian food brand. Built with React 19, Vite, TypeScript and Motion. It is a static site: no backend, accounts or API keys. Orders are sent to Neetu as a prefilled WhatsApp message.

## What’s on the site

| Page | Address | What it does |
| --- | --- | --- |
| Home | `/` | Hero, flip-book menu (with an “All dishes” grid view), ready-to-eat products, weekend specials, Neetu’s story, gallery, contact |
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
- Subtotal includes only fixed-price items. Cake (“from ₹300”) and sabzi (price on WhatsApp) are listed but left out of the subtotal, and the message says so.
- The WhatsApp message lists each item, quantity, line price, subtotal, the customer’s name and note. Nothing is charged on the site.

## Design

Colours come from the logo: kumkum maroon `#7E1A1F`, wine `#3B0A0F`, cream `#FBF2E2`, haldi gold `#C8922F`, with leaf green only for the veg mark. Type is Fraunces (headings), DM Sans (text) and Caveat for Neetu’s handwritten notes.

Effects: logo loader, cursor ring with a gold trail (mouse only), magnetic buttons, word-by-word headline reveal, layered hero parallax with 3D tilt, infinite dish marquee, 3D page-turning menu book, tilt cards in a bento grid, scroll zoom, stacked weekend cards, parallax story, a draggable 3D photo ring, glass header and cart drawer. Everything respects “reduce motion” settings, and touch devices get native scrolling with swipe-to-turn pages.

## Deploying

**Vercel:** import the GitHub repo, choose the Vite preset, build `npm run build`, output `dist`. `vercel.json` sends every page address to the app so QR links work.

**Netlify:** same build settings. `public/_redirects` handles page addresses.

After choosing a domain, add `<link rel="canonical">` and an absolute `og:url` / `og:image` in `index.html`.
