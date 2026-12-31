# Atlas Cash & Carry catalogue

A Vite, Tailwind CSS and vanilla JavaScript storefront with a Git-backed JSON catalogue.
Decap CMS edits the data. Vite renders the public pages at build time. Customers can
request quotes and samples or send a list of products without creating an account.

The trading name and logo are confirmed. The existing email and domain remain in use pending confirmation. The only supplied department is
Packaging and Disposables. See [the roadmap and release checklist](ROADMAP.md) before publishing.

## Run locally

Use Node 24 and npm. In the project directory run the following commands.

```sh
npm ci
npm run dev
```

Use the local URL printed by Vite. For a production build and tests run the following.

```sh
npm run check
npm run preview
```

- `npm run validate` checks the data, CMS file paths, unique identifiers, image files and relationships.
- `npm run build` validates, renders to `dist/` and checks internal links, sitemap entries and manifest icons. Serve `dist/` at the domain root.
- `npm run check` runs ESLint, Node tests, the build and Playwright. Browser tests use port 4260. They use Edge on Windows if installed. Otherwise install Chromium with `npx playwright install chromium`.
- For the other engines, run `npx playwright install chromium firefox webkit`, then set `CROSS_BROWSER=1` in your shell and run `npm run test:e2e` after the build. In PowerShell use `$env:CROSS_BROWSER='1'`.
- Vite rejects local form submissions. The browser tests simulate delivery and network failure. They send no customer data to an external service. WhatsApp and directions links open third-party services.

## How pages are built

`index.html` is the shared shell. `vite.config.js` uses `scripts/site.mjs` to render the same routes
in development and production. The layout and page components live in `scripts/layout.mjs` and
`scripts/storefront.mjs`. Legal content is in `templates/`. Styles are in `src/styles/`.

The build emits a page per department, category and product, plus metadata, a manifest,
robots.txt, and a sitemap. Old `products.html`, `category.html?name=...` and `product.html?id=...`
links use a JavaScript redirect with a catalogue link as fallback. Keep the old model numbers and
category slugs. Review permanent redirects with the hosting owner before a domain change.

Product details and catalogue links are present in the HTML. `src/products.js` handles filters,
sorting and pagination in the browser. The URL holds the current selection. Each listing initially
includes all its cards. Recheck payload sizes and filtering speed against the first large inventory.

## Edit the range

The CMS at `/admin/` uses DecapBridge and targets `master`. **Saving there can publish changes.**
Use local JSON files or a separately configured test backend for review. All files in `public/`
are public. Keep costs, private pricing, supplier terms, credentials and customer information out.

| File in `public/` | Purpose |
| --- | --- |
| `site.json` | Trading name, logo, registered office, warehouse, hours, contact links, canonical domain and homepage copy |
| `departments.json` | Top-level departments and URL slugs |
| `categories.json` | Categories, each linked to a department slug |
| `brands.json` | Brands referenced by slug |
| `products.json` | Products with permanent IDs, SKUs, slugs, one or more categories, optional brand, descriptions, images, pack details and attributes |
| `admin/config.yml` | Editor fields and relationships |

Create referenced departments, categories and brands first. Use lowercase hyphenated slugs.
Never reuse a product ID. Preserve it if the name or SKU changes. A changed URL needs a redirect.
Use `unavailable` to disable adding a product, `enquire` for uncertain availability and
`available` for confirmed stock. The stock flag is manually maintained. Only enable
`sample_available`, `featured` and `special_offer` where appropriate.

A pack can include `selling_unit`, `quantity`, `size` and `unit`. For example, a case of six
500 g packs has quantity 6, size 500 and unit g. Omit unknown values.

Product photos are optional. If the catalogue image is blank, the first gallery photo is used. If both are blank, the site displays `/img/image-placeholder.png` on cards, product pages and saved lists. Uploading a photo replaces the placeholder automatically. Each uploaded image needs a
local /img/ path and descriptive alt text. Use PNG, JPEG, WebP or AVIF. Gallery thumbnails
are optional. The homepage groups products by category until multiple departments exist.

## Enquiries and hosting

`src/services/basket.js` stores a versioned list of product IDs and quantities in
`wholesale.list.v1`. Customers can clear the list or switch to tab storage. With both storage
APIs blocked, internal navigation uses a temporary URL fragment. Reloading may lose that list.
Contact details stay out of saved lists. Lists are device-specific and do not follow a domain change.

`src/enquiry.js` resolves IDs against the latest catalogue, marks unavailable lines and excludes
them from submissions. Customers can copy the list, open WhatsApp or submit the form. Long messages
use a copy-and-paste fallback. Successful requests offer a separate clear action. Failed attempts
preserve the list. Staff should confirm quantities, packs, availability and prices when replying.

Keep the existing Netlify build and publish settings under review. Enable form detection and
configure delivery for both `contact` and `product-enquiry` on the correct site. The sales
address in `site.json` controls visible links. Form notification recipients are set in Netlify.
Verify receipt with authorised test data before launch. No customer database or payment service is needed.

Optional Google Maps embeds use `VITE_MAPS_EMBED_KEY` in the host environment or ignored
`.env.local`. Restrict the browser key to approved sites and the Maps Embed API. It is visible
in the built page. Directions work without a key. The iframe loads only with map consent.
