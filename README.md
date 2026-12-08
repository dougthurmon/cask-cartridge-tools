# Cask & Cartridge Gear Checklist

A static checklist of the products in the [Model Y L Gear Shop](https://caskcartridge.substack.com/p/model-y-l-gear-shop) post on [Cask & Cartridge](https://caskcartridge.substack.com). Check off what you own or have packed, add a short note, and keep that list in this browser.

The publication is Doug Thurmon’s Cask & Cartridge brand. His X account is [x.com/caskcartridge](https://x.com/caskcartridge).

## How to open it

Open `index.html` in a browser. No install, account, or server is required. The page uses only local files, so it also works if you serve the folder with any static file server.

It is suitable for GitHub Pages from the repository root later. `.nojekyll` is included so Pages will not run the folder through Jekyll. This repository is not a published site yet.

## How it’s organized

- `index.html` — page structure, links, and the fitment legend
- `styles.css` — layout, including a narrow phone layout
- `gear-data.js` — product names, categories, fitment labels, and links copied from the Gear Shop post
- `app.js` — rendering, checkboxes, notes, search, progress, and reset

Checks and notes are stored in `localStorage` under `cask-cartridge-gear-checklist-v1`. They stay on this device. Reset clears that saved list after a confirmation. There is no backend, account, paid service, or tracking.

## Where the product list came from

The list was read from the public Gear Shop post on December 8, 2026. On the page, the post is dated November 28, 2026, and the post record’s `updated_at` was December 7, 2026.

The post links 36 products:

- 24 labeled **Model Y L (verified)**
- 7 labeled **Universal**
- 5 labeled **Model Y 2025+ Juniper** (five-seat gear, not a Model Y L fit)

That matches the post’s own description of 24 items verified for the six-seat L, with Juniper-only gear labeled separately. The post does not list prices, so this page does not either. Product links are the affiliate links printed on the post (`tag=caskcartridge-20`). The post says Cask & Cartridge earns from qualifying Amazon purchases.

Short notes under a few sections (roof shades, floor mats, paint-protection film, the J1772 adapter, and the Juniper group) are summaries of warnings on the post, not extra products.

## Built with Grok

This checklist was built with Grok.
