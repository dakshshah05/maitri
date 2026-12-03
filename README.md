# Maitri

A single-page React website for Neetu Shah’s homemade vegetarian food brand. Built with Vite, TypeScript, Tailwind CSS, Motion for React, and Lucide icons. The site is static and requires no API keys, environment variables, accounts, or backend.

## Run locally

Use Node.js 22.12+ (tested with Node 24) and npm.

```sh
npm ci
npm run dev
```

```sh
npm run lint
npm run typecheck
npm run build
npm run preview
```

## Edit the site

- `src/data.ts`: business contact details, regular menu, weekend options, image names, navigation, and WhatsApp messages.
- `src/components.tsx`: reusable navigation, menu cards, special cards, image and WhatsApp links, footer.
- `src/App.tsx`: page composition and hero motion.
- `src/styles.css`: warm cream/leaf green tokens, responsive layouts, paper texture, focus styles, and motion fallbacks. Tailwind is available for common utilities.
- `public/images`: optimized local WebP assets in 480, 800, and 1280 px widths. Fonts are bundled locally through Fontsource.
- `index.html`: title, description and sharing metadata. Set an absolute `og:image`, `og:url`, and canonical link once the final production domain is known. No canonical is guessed.

WhatsApp actions open a prefilled enquiry in a new tab; the visitor reviews and sends it. No message is sent by the site. The regular brownie price is shown only alongside the single-tub weekend price. There is deliberately no ordering checkout or invented availability.

## Design and assets

The editorial direction combines Fraunces and DM Sans, a paper-toned hero mat, a bento menu, and terracotta/green weekend features. The supplied `Maitri Homemade Bakes & Bites.png` is retained and optimized for the About section. The navigation uses a typographic wordmark to remain legible at small sizes.

No thali photograph was supplied. Six illustrative AI-generated food photographs (hero thali, Theple, cake, sev khamni, brownie tub, and aloo pyaaz sabzi) were created for this implementation. These are visual representations, not documentary photos of Neetu’s actual products. Replace them with business photography when available. The hero caption labels the thali as serving inspiration; it is not offered as a menu item. Paratha and mathri use intentional text-led cards.

To replace imagery, put `hero.png`, `brownie.png`, `sabzi.png`, `theple.png`, `cake.png`, and `khamni.png` in a source directory, then run:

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
