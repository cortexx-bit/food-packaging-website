# Packaging repairs and wholesale launch

The local branches are sequential. Review `test/catalogue-validation` for the packaging
release and `release/cash-and-carry` for the combined result. Publish the packaging repairs
first if the new brand or range is still pending. The redesign depends on the repaired site.
Keep catalogue data and templates from the same release together.

## Release 1 · Existing packaging site

- [x] Capture desktop and mobile journeys and check all ten records and four categories.
- [x] Correct HP10 to Bagasse and the medium fish-and-chips box to 900 ml. Align CMS types and asset paths.
- [x] Share layout, catalogue loading, safe product cards, gallery, consent and keyboard navigation.
- [x] Retain sample, quote and ordinary contact forms. Offer directions without a map key.
- [x] Generate the sitemap at build time, check local links and remove unused assets from the published build.
- [x] Add local lint, data validation, unit tests, production build and browser checks.
- [ ] Verify the existing Netlify plan, usage alerts, form delivery, CMS access and Fancybox licence.
- [ ] Review the previously embedded Maps key with the account owner. Restrict or rotate it as appropriate.
- [ ] Review staging URLs, response headers, branch protection and CI changes separately before enabling them.

## Release 2 · Cash & carry

- [x] Retain ten products and four categories in the permanent Packaging and Disposables department.
- [x] Add stable IDs, brands, optional packs and attributes, availability, offers and sample flags. Update Decap fields.
- [x] Build responsive landing, catalogue, product, enquiry, contact, about and policy pages with shared business settings.
- [x] Add static product URLs, legacy link handling, search, department, category and brand filters, sorting and pagination.
- [x] Add guest lists, quantities, device or tab storage, failure recovery, copy, WhatsApp and a separate Netlify enquiry form.
- [x] Exercise a larger test catalogue, narrow layouts, old links and enquiry failures locally.

### Business inputs and catalogue import

- [ ] Replace the provisional KMZ wordmark, favicon, generated homepage image and copy with approved brand materials where required. Confirm the new trading name and canonical domain.
- [ ] Confirm registered company details, warehouse address, hours, telephone, WhatsApp, inbox, sample policy and pack sizes. Check supplier evidence for material, food use, compostability and certification claims.
- [ ] Obtain a representative inventory export. Agree which identifier stays stable across exports, leading zeros, character encoding, units, variant rows, department and brand mappings, and image sources.
- [ ] Map approved columns to the schema in [README.md](README.md). Prepare a dry run in an isolated branch. Match by permanent ID, report duplicate or missing SKUs and references, and flag missing rows for review. Never delete omitted items automatically.
- [ ] Review added, changed and unavailable products with the owner. Run `npm run check`, verify counts, compare representative packs with the source and measure catalogue page size before importing the full range.
- [ ] Review privacy, cookies, trading terms, retention, WhatsApp handoff and publication dates with the business.

### Hosting and release checks

1. Confirm the intended site and plan limits with the owner. Keep the existing Netlify and DecapBridge setup for the pilot. No extra paid integration has been added.
2. In a separate preview, confirm the domain, canonical URLs, indexed pages, legacy query strings, unknown product handling and map preferences. Exercise CMS saves only against an isolated backend.
3. Confirm Netlify recognises both forms, `contact` and `product-enquiry`. Configure their notifications. With permission, check delivery and reply handling for a sample, a quote and a multi-item request including SKUs and quantities. Check spam handling and the WhatsApp recipient.
4. Record the last working deploy and matching source commit. Back up current CMS data and reconcile changes made during development. Rehearse restoring the previous deploy in staging. Review any required redirects and automation changes before publishing.
5. After approval, publish the reviewed release and repeat smoke tests. If enquiries or core routes fail, restore the previous verified deploy, pause CMS writes and reconcile source and data through review.

## After the pilot

Check enquiry volume, delivery failures, hosting usage and customer feedback. Consider customer
accounts only if there is demand for repeat orders, cross-device lists, shared business access or
private pricing. Reassess hosting if form costs, inventory size or integration requirements change.
Checkout, online payments and live inventory synchronisation remain future decisions.
