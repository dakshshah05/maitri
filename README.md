# Maitri

A single-page React website for Neetu Shah’s homemade vegetarian food brand. Built with Vite, TypeScript, Tailwind CSS, Motion for React, and Lucide icons. The site is static and requires no API keys, environment variables, accounts, or backend.

## Run locally

Use Node.js 22.12+ (tested with Node 24) and npm.

```sh
npm ci
npm run dev
```

```sh
npm test
npm run lint
npm run typecheck
npm run build
npm run preview
```

## Edit the site

- `src/data.ts`: business contact details, regular menu, weekend options, image names, navigation, and WhatsApp messages.
- `src/cart-model.ts`: orderable options, unit prices, quantity validation, cart calculations, and combined WhatsApp messages. Update this alongside menu display prices when pricing changes.
- `src/cart.tsx` and `src/cart-context.ts`: quantity controls, persistent cart, accessible native dialog, and optional order notes.
- `src/components.tsx`: reusable navigation, menu cards, special cards, image and WhatsApp links, footer.
- `src/App.tsx`: page composition and hero motion.
- `src/styles.css`: warm cream/leaf green tokens, responsive layouts, paper texture, focus styles, and motion fallbacks. Tailwind is available for common utilities.
- `public/images`: optimized local WebP assets in 480, 800, and 1280 px widths. Fonts are bundled locally through Fontsource.
- `index.html`: title, description and sharing metadata. Set an absolute `og:image`, `og:url`, and canonical link once the final production domain is known. No canonical is guessed.

WhatsApp actions open a prefilled enquiry in a new tab; the visitor reviews and sends it. No message is sent by the site. The regular brownie price is shown only alongside the single-tub weekend price. Customers select quantities, add any product to their cart, and send a combined WhatsApp enquiry. No payment or invented availability is included.

## Design and assets

The editorial direction combines Fraunces and DM Sans, a paper-toned hero mat, a bento menu, and terracotta/green weekend features. The supplied `Maitri Homemade Bakes & Bites.png` is retained in the repository. The About section features the supplied `Neetu.jpeg` portrait of Neetu Shah, owner and chef, served as optimized responsive WebP images. The navigation uses a typographic wordmark to remain legible at small sizes.

No thali photograph was supplied. Eight illustrative AI-generated food photographs (hero thali, Theple, cake, sev khamni, plain paratha, mathri, brownie tub, and aloo pyaaz sabzi) were created for this implementation. These are visual representations, not documentary photos of Neetu’s actual products. Replace them with business photography when available. The hero caption labels the thali as serving inspiration; it is not offered as a menu item. Plain Paratha and Mathri now have matching generated product photos.

To replace imagery, put `hero.png`, `brownie.png`, `sabzi.png`, `theple.png`, `cake.png`, `khamni.png`, `paratha.png`, and `mathri.png` in a source directory, then run:

```sh
node scripts/prepare-images.mjs path/to/source-directory
```

The optimized images are committed, so this step is unnecessary for ordinary builds.

## Accessibility and motion

Native section links, a skip link, visible focus, descriptive enquiry labels, a labeled vegetarian symbol, and 44 px action targets are included. Mobile navigation preserves toggle focus and closes on Escape or destination selection. Destination selection moves focus to its section.

The weekend stack is enabled only on wide, tall viewports. Keyboard focus returns it to ordinary flow so links cannot be hidden beneath the next card. Smaller viewports, reduced motion, and short desktop screens use normal document flow. Reduced motion disables entrance motion, parallax, hover zoom, transitions, and sticky stacking; coarse pointers disable hero translation. Content is visible before animation initialization.

## Deploy to Vercel

1. Import `dakshshah05/maitri` from GitHub into Vercel.
2. Select the **Vite** framework preset.
3. Install with `npm ci`, build with `npm run build`, and use `dist` as the output directory.
4. Deploy without environment variables. Update sharing and canonical metadata after choosing the public domain.

No deployment has been created automatically; the repository is prepared for the owner to deploy.

## Verification

See `VERIFICATION.md` for the completed checks and environment limitations.

## Cart behaviour

Theple has separate piece and vacuum-pack options. Sev Khamni uses 250 g boxes, Mathri uses kilograms, and each double-brownie offer contains two tubs. Quantity is a whole number from 1 to 99 per option. Repeated additions merge the same option. Items and quantities are saved locally on the customer’s browser; malformed saved data is ignored, and the cart remains usable if storage is blocked.

The cart supports quantity changes, removal, an empty state, and an optional note. The native dialog traps keyboard focus, closes on Escape, and restores focus to the cart trigger. WhatsApp includes product names, quantities, units, line prices, and the note. The priced-items subtotal excludes cake (starting price only) and sabzi (price/portion size to confirm). All orders remain enquiries until Neetu confirms. General WhatsApp links include current cart items when the cart is populated.
