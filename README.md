# Prime Jackets · React storefront

Prime Jackets reference-based storefront, a separate React administration app, and a same-origin PHP/MySQL API for Hostinger shared hosting. Built with the latest stable packages resolved during this implementation; exact versions are recorded in `package-lock.json`.

## Quick start

Requirements: Node.js 22.12+ (Node 24 recommended).

```powershell
npm install
npm run dev
```

Storefront: **http://localhost:5173/**

In a second terminal:

```powershell
npm run dev:admin
```

Administration: **http://localhost:5174/admin/**. Select **Open read-only preview** to inspect the UI without a database. The frontend dev server must also be running to serve the admin preview's catalog images.

**Roman Urdu:** Frontend chalane ke liye root folder mein `npm install` aur `npm run dev` chalayein. Admin preview ke liye doosre terminal mein `npm run dev:admin` chalayein. Asal login, registration aur orders Hostinger par PHP/MySQL configure karne ke baad kaam karenge.

## Project structure

| Folder | Purpose |
| --- | --- |
| [Frontend](./Frontend/) | React, Tailwind CSS 4, React Router storefront and local images |
| [Admin](./Admin/) | Separate React admin app, deployed at `/admin/` |
| [Database](./Database/) | MySQL schema, catalog seed, route inventory and reference-import results |
| [api](./api/) | PHP 8.2+ JSON API using PDO MySQL and cookie sessions |
| [scripts](./scripts/) | Reference import, build packaging and verification utilities |
| [tests](./tests/) | Catalog and commerce regression checks |

## Storefront functionality

- Responsive homepage with seasonal banner, collections, best sellers and new arrivals.
- All 30 discovered main-menu collections, including their imported pagination results.
- 403 product routes with local catalog images; successfully inspected products also have full galleries and factual specifications. Product descriptions use original store copy. See the import inventory for incomplete detail imports.
- Search, sorting, price/gender/color filtering, pagination, currency display and wishlist.
- Product image galleries, zoom, size selection, size guide and custom measurements.
- Variant-aware cart, quantities, persistence and XMAS10 coupon.
- Billing/shipping forms, guest checkout, order preview and confirmation.
- Login/register, password recovery/reset, account dashboard, orders, address and account details.
- Tracking, contact/callback forms, policies, story, jacket process/care and blog routes.
- Accessible dialog behavior, keyboard controls, reduced-motion support and 404 page.

### Preview versus live store

The local default is an honest preview, not a simulated authenticated service. No customer password is stored in browser storage. Checkout preview does not submit an order or process a payment; the confirmation explicitly identifies the preview. Cart/wishlist/currency preferences are browser-local.

With the configured PHP API, accounts, contact messages, reviews and orders are stored in MySQL. Order prices, quantities, custom-size surcharge, stock, coupons and totals are validated on the server. The server uses transactions and a session-scoped idempotency key for checkout. Administrative changes require a server-verified admin role.

**Payments:** only manual bank transfer is implemented. No Stripe/PayPal/card processor or payment webhook is configured. Payment badges are reference visual assets, not evidence of an active gateway. There is no automatic refund or automated shipping integration. Tax is not calculated and shipping defaults to free; configure your business rules before accepting real sales.

## Admin functionality

- Dashboard with genuine paid-revenue/order/product/customer counts once connected.
- Product create/edit, prices, stock, publication state, galleries and collection assignment.
- Order details, status, independently verified payment status and carrier/tracking fields.
- Registered-customer list, contact/callback inbox and moderated reviews.
- Read-only preview with no invented customers, orders or revenue.
- No bundled default admin password. See [Hostinger setup](./HOSTINGER.md).

## Build and verify

```powershell
npm test
npm run check:php
npm run build
npm run db:seed
npm run package:hostinger
```

Browser verification (start both dev servers first; requires installed Chrome):

```powershell
npm run test:browser
```

The PHP check is a static parser check, **not** PHP/MySQL runtime integration testing. PHP and MySQL were not installed in the supplied local environment. Before going live, run the end-to-end live checks in [HOSTINGER.md](./HOSTINGER.md).

## Local PHP development (optional)

1. Install PHP 8.2+ with `pdo_mysql` and `mbstring`, and MySQL 8 or MariaDB 10.6+.
2. Import [schema.sql](./Database/schema.sql), then [seed.sql](./Database/seed.sql).
3. Copy [config.example.php](./api/config.example.php) to `api/config.local.php`; set database values and `site_url` to `http://localhost:5173`.
4. Start PHP from the repository root: `php -S 127.0.0.1:8080`.
5. Copy each app's environment example to `.env.local`, set `VITE_API_PROXY=http://127.0.0.1:8080`, then restart Vite.
6. Use the storefront origin for local login/API testing. For simultaneous authenticated admin testing, use a same-origin production-style server or set `site_url` to the admin development origin instead. Production uses one origin for both apps.

## Reference fidelity and import limitations

Reference inspected: https://primejackets.com/. Menus, homepage content, categories/pagination, representative product pages, account forms and information pages were explored. The reference returned **403** for the contact page and later **429** for most detail-page requests. Its sitemap URL also returned a homepage rather than a usable XML inventory. Consequently this is a substantial reference-based implementation, **not a verified pixel-identical or exhaustive mirror** of every original page, review, variant or private checkout state.

- Product detail pages without successfully imported details use a clearly generic product-information layout and the imported catalog image.
- Blog and policy pages use original, illustrative copy, not complete reproductions of third-party articles or policies. Review and adapt all policy wording to your actual business practices.
- Individual reference customer reviews are not reproduced; imported rating metadata is distinguished from reviews submitted to this store.
- General size charts, custom sizing surcharge and starting stock are implementation defaults, not verified original business data. Starting stock is **30 per product**, with no per-size inventory; update before selling.
- Business name/address/email, social links and visual assets are retained as reference content. Replace them with your own authorized brand/assets and accurate business details before publication.
- Reference resynchronization is an explicit manual tool. It is not an automated crawler. It stops on a rate-limited response. Do not run it repeatedly against a blocked server or reseed an operating store without a data migration/backup.

See [reference-inventory.json](./Database/reference-inventory.json) for recorded import failures and [routes.json](./Database/routes.json) for implemented route inventory.

No site has been deployed and no Hostinger credentials are included.

## Deploying to Vercel

See [VERCEL.md](./VERCEL.md) for the prepared storefront/admin deployment configuration. Select `Frontend` as the Vercel Root Directory; the configured build assembles both apps into one static deployment. Full accounts/orders still require the external PHP/MySQL integration described in that guide, or a separate backend migration.
