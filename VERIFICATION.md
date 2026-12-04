# Verification

Verified on 3 December 2026 with Node 24.12.0 and npm 11.6.2.

## Build and dependencies

- ESLint passed.
- TypeScript checking passed.
- Production Vite build passed.
- Dependency audit: zero vulnerabilities after updating Sharp to 0.35.6.
- Production preview served successfully at `http://127.0.0.1:4173/` after running outside the restricted sandbox.

## Responsive layout

- Browser viewport checks at 360, 390, 768, 1024, and 1440 px reported no horizontal overflow and no broken loaded images.
- Visually inspected the hero, menu, weekend cards and contact section across phone and desktop layouts; inspected the tablet menu composition.
- Prices remain HTML text, including both Theple units and separate single/double brownie prices.
- All three special actions measured at least 44 px high on desktop.

## Navigation and keyboard

- Mobile menu opens and closes; Escape restores focus to the toggle.
- Destination selection closes the panel and focuses its section.
- Fixed an observed mobile anchor bug by taking the dropdown out of layout flow. Retest placed the menu heading below the sticky header (heading top 184 px; header bottom 73 px).
- All internal anchor destinations exist. Menu, Weekend Specials and Contact navigation exercised in browser.
- Keyboard traversal reached single brownie, double brownie and sabzi enquiries. Focus returns the stack to normal flow; confirmed computed position was `relative` while focused.

## Business data and enquiries

Inspected all five regular-item messages and the three weekend messages in the rendered DOM after URL decoding. Each uses `https://wa.me/919352424588` and identifies its correct item/option. Single brownie message includes ₹550; double includes ₹1,000; sabzi asks for pricing and availability. The general message also matches the brief. The phone link is `tel:+919352424588`.

No WhatsApp message was sent and no phone call was placed.

## Assets and runtime

- All seven rendered images loaded with nonzero natural width.
- No browser console errors or warnings were reported in the production preview.
- Local responsive WebP images and bundled fonts are included in the build.
- Supplied brand artwork is retained; missing food photography uses six generated illustrative images. Paratha and mathri have text-led cards.

## Limits

- Reduced-motion and coarse-pointer fallbacks were reviewed in source; the available browser API did not expose media-preference emulation. OS reduced-motion and a physical touch device were not exercised.
- No automated layout-shift performance score, screen-reader session, or external WhatsApp app handoff was run.
- The GitHub repository is ready for Vercel import; no hosting deployment or final domain was requested. Canonical and absolute sharing URLs remain to be set after deployment.

## Cart and additional photography update

- Added local responsive Plain Paratha and Mathri photos; all five regular products now have photography.
- Five automated cart tests pass (`npm test`): exact two-pack Theple message, merging and variant separation, editing/removal, every product’s pricing, invalid stored data, and empty/quote-only carts.
- Lint, type checking, and production build passed after the update.
- Browser-tested adding all nine orderable options, combining into one message, increasing quantities, removing items, and optional notes.
- Confirmed the exact example: two Theple vacuum packs produces a ₹50 line and ₹50 priced subtotal in the decoded WhatsApp URL.
- Cart survived a page refresh. Escape closed the dialog and restored focus to the cart button. Removing every line showed the empty state; Explore the menu closed the dialog successfully.
- At 360 px, cart content width equaled its scroll width with no horizontal overflow. The updated storefront passed overflow checks at 360, 390, 768, 1024, and 1440 px. All loaded images had nonzero natural width.
- Production browser console reported no errors or warnings. No WhatsApp message was actually sent.
- Earlier single-item link checks describe the original version; the updated product controls use cart selection and a combined WhatsApp enquiry. Reduced-motion limitations above still apply.

## Owner portrait — 4 December 2026

- Replaced the About illustration with the supplied Neetu.jpeg portrait, with her name and Owner & chef caption and updated introduction.
- Added optimized 400 px and 800 px WebP variants, responsive image selection, descriptive alt text, reserved dimensions and lazy loading.
- Lint, TypeScript checking and production build passed.
- Visually inspected desktop and 390 px mobile layouts. Portrait loaded successfully, no horizontal overflow or browser console errors observed.
