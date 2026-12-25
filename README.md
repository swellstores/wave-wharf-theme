# Wharf

Wharf is a free storefront theme for **Wave**, the Swell storefront app with a visual editor and an AI agent. It is built for wholesalers, distributors and brands with a trade side, whose buyers know their SKUs, buy by the case and reorder the same lines. It is dense and calm: order tables instead of browsing, SKUs beside every product, and each buyer's prices and quantity rules shown plainly.

![Wharf on a desktop screen](assets/preview.png)

- Listing copy (the Swell Theme Store page): [`DESCRIPTION.md`](DESCRIPTION.md)
- The installable theme app: [`app/`](app)

## Using it

1. Install Wharf from the Swell Theme Store. It is free, and it installs the **Wholesale Desk** app with it.
2. Customize it in the Wave editor: click any section or line of text to change it, set fonts, colors, spacing and Wharf's own settings in the Theme tab, or ask the AI agent for a change in plain words.
3. Publish when it's ready. Until then every change stays a draft.

Wharf reads the store's own Swell data (products, categories, customer groups and their prices, price breaks, menus and store details), so set those up in the Swell dashboard first. Shoppers check out on Swell's hosted checkout.

## Wholesale Desk

Wharf requires the [Wholesale Desk](https://github.com/swellstores/wholesale-desk-app) app (`wholesale_desk`, 2.0.2 or later). Wholesale Desk runs account applications and approval, quick order by SKU, the bulk order grid, saved lists, quotes, PO numbers, payment terms and the checkout checks. Wharf has no wholesale sections of its own: its templates place Wholesale Desk's storefront blocks, which the merchant can move, hide or change in the editor:

- **Home:** Wholesale info (terms and how to apply) and Quick order, then product tables
- **Product:** the bulk order grid under Add to cart
- **Cart:** the PO number and Request a quote, above Checkout
- **Account:** Quick order, Saved lists, Your quotes, Payment terms and Your company

Quick order and applications are Wholesale Desk's own pages, `/wholesale/quick-order` and `/wholesale/apply`; link to them from your menus. Who can see the store or its prices is the storefront's Store access setting in Wave, not a theme setting.

Group prices, price breaks, case packs and standing orders are Swell's own, so they work with or without the app.

## What's inside

Wharf changes the store's look and how buyers order. Its own sections:

- `product_table`: products as order table rows with photo, name, SKU, pack size, stock, price, lowest price break and a quantity box; on category and search pages, sidebar filters, sort and pages
- `price_breaks`: the product's quantity prices as a table, with the saving at each step
- `spec_sheet`: the product description and its attributes as a specifications table
- `benefit_strip`: up to four trade promises with icons, above the footer

Its own templates are home, product, collection, search, cart, account, password and not found. The header group is the core announcement bar ("Wholesale prices for trade accounts" with an Apply link, yours to change) and the core header; the footer group holds the trade promises and the core footer. The product page shows the SKU under the name, an option of the core Title block. Its theme settings (`theme/config/settings_content.json`) cover adding from tables per row or for the whole table; price breaks, the pack size attribute and photos in tables; what happens after adding to the cart; a sticky header; Powered by Swell. Its colors, fonts and style choices are in `theme/config/settings.json`.

Wharf sends no JavaScript of its own: every Add, filter and form is a plain form, and on phones tables fold into readable rows.

## How it's built

Wharf is built on Swell's shared theme core, like every Wave theme. The core provides the sections every theme has (header, footer, cart, account, search, blog, policies and the rest) and Store text, and every theme must show a Header and a Footer group on every page; Wharf adds its own sections, templates, settings and design over it. `app/` is the assembled theme, built from the core and the files here; change Wharf's own files and rebuild it, never edit `app/` by hand. [`AGENTS.md`](AGENTS.md) has the build commands and how releases work.

How a section is written, the repository layout and how a theme is assembled are the same for every theme on the core: see the README of [Tide](https://github.com/swellstores/wave-tide-theme), Swell's first free theme.

## License

Wharf is open source under the MIT license (`LICENSE`).
