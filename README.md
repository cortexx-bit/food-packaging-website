# KMZ packaging catalogue

Use Node 24 and npm. Run `npm ci`, `npm run dev`, `npm run check` and `npm run preview`.
Playwright uses Microsoft Edge on Windows, or Chromium from `npx playwright install chromium` elsewhere.
Tests use port 4260. Build with `npm run build` and serve `dist/` at the domain root.
The build validates the Decap catalogue, injects the shared layout and generates a sitemap in dist.
Source files are never updated by a build. Form handling requires Netlify Forms to be enabled.

Only set `VITE_MAPS_EMBED_KEY` in the hosting environment or ignored .env.local. Use a browser key
restricted to the authorised sites and Maps Embed API. It is visible to visitors. Without a key,
directions remain available. The embed requires optional map consent.

See [ROADMAP.md](ROADMAP.md) for release checks. The admin uses the configured Git gateway and
publishes to master. Do not save test data against production. Deploy and verify a separate preview
before approving a release. Roll back by restoring the previous verified deploy and reverting the
corresponding source changes through review.
