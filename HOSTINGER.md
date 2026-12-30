# Hostinger deployment · PHP + MySQL

This project is designed for Hostinger shared hosting with PHP 8.2 or newer, MySQL 8/MariaDB 10.6+, `pdo_mysql`, `mbstring`, HTTPS and Apache/LiteSpeed rewrite support. React runs as static production files; Node.js is needed on your computer for the build, not on the hosting server.

## 1. Build an upload package

From the project root:

```powershell
npm install
npm test
npm run check:php
npm run build
npm run db:seed
npm run package:hostinger
```

The output is `release/hostinger/`:

```text
hostinger/
  public_html/
    index.html
    .htaccess
    assets/
    images/
    fonts/
    admin/
      index.html
      .htaccess
      assets/
    api/
      index.php
      bootstrap.php
      config.example.php
      create-admin.php
      .htaccess
  schema.sql
  seed.sql
  HOSTINGER.md
```

Upload **the contents of `public_html`** into your domain's `public_html` with Hostinger File Manager or SFTP. Include both `.htaccess` files and the API's `.htaccess`. The package supports deployment at the domain root; subdirectory deployment requires changing Vite base/router and rewrite rules.

Do **not** put SQL files, source files, `node_modules`, `.env` files, the deployment guide or the whole repository in the public web root.

## 2. Create and import the database

1. hPanel → **Databases → MySQL Databases**: create a database and a database user. Save the full Hostinger-prefixed database/user names.
2. Open **phpMyAdmin** for that database.
3. Import [schema.sql](./Database/schema.sql).
4. Import [seed.sql](./Database/seed.sql) **once**, into the new store database. It includes the imported product catalog, collections and XMAS10 coupon.

The schema intentionally does not run `CREATE DATABASE`, create a MySQL user, or drop existing tables. Hostinger controls these through hPanel. The seed is initial data, not a safe migration for an existing live store. Back up first if a database already contains data.

## 3. Configure the PHP connection

In File Manager, copy `public_html/api/config.example.php` to `public_html/api/config.local.php` and replace the sample values:

```php
<?php
return [
  'db_host' => 'localhost',
  'db_port' => 3306,
  'db_name' => 'YOUR_HOSTINGER_DATABASE_NAME',
  'db_user' => 'YOUR_HOSTINGER_DATABASE_USER',
  'db_password' => 'YOUR_DATABASE_PASSWORD',
  'site_url' => 'https://your-domain.com',
  'mail_enabled' => false,
  'mail_from' => 'orders@your-domain.com',
  'session_name' => 'prime_jackets_session',
];
```

`site_url` must exactly match your canonical origin (including `www` if used), with HTTPS. All API requests must remain same-origin. Do not place these credentials in React code or a `VITE_*` environment variable.

Use HTTPS with Hostinger SSL. Keep configuration files readable only as necessary for your PHP user, commonly `600` or `640` depending on the hosting account. Do not make them world-writable. The included API `.htaccess` denies HTTP access to the config and CLI setup files.

Check `https://your-domain.com/api/index.php?route=session`. A configured API returns JSON containing `user: null` and a CSRF token. A setup/database error must be resolved before live order/account testing.

## 4. Create your administrator

### Without SSH

1. Go to `/my-account` on **your new domain** and register your own administrator-owner email with a strong password.
2. In phpMyAdmin, run the following with **your actual registered email**, not the placeholder:

```sql
UPDATE users
SET role = 'admin'
WHERE email = 'YOUR_REGISTERED_OWNER_EMAIL'
LIMIT 1;
```

3. Open `/admin/` and sign in. Only promote an account that you control. There is no default admin credential to remove.

Alternatively, edit and run [promote-admin.sql](./Database/promote-admin.sql).

### With SSH / PHP CLI

From `public_html`:

```sh
php api/create-admin.php owner@your-domain.com "Store Owner"
```

The password is read interactively from standard input, not from shell arguments. Input may be visible in the terminal, so use a private session. The script is CLI-only and does not overwrite an existing account. To promote an already registered account, use the explicit SQL method above.

## 5. Email, payments and business configuration

- Configure a real domain mailbox and verify Hostinger PHP `mail()` delivery. Set `mail_from` to that address and `mail_enabled` to `true` only once working. Password reset links expire after 30 minutes and invalidate existing authenticated sessions on successful reset. For reliable production delivery, integrate authenticated SMTP with an established mail library/provider.
- Payment is **manual bank transfer only**. Orders are `on_hold` and `unpaid` until an administrator independently verifies funds. Supply accurate bank instructions through your business's customer-support process. No payment-card data is collected. Setting an order to `refunded` only records the status; it does not move money.
- Configure a payment gateway and verified webhooks before advertising card/PayPal payments. Reference payment logos do not activate gateways.
- Review actual stock, product-specific sizes, materials, tax, delivery coverage/charges and custom-size pricing. Seed inventory of 30 and free shipping/no tax are placeholders. Per-size inventory is not implemented.
- Replace the reference brand, address/email/social links and images with your own authorized and accurate business material. Policy and blog wording is original illustrative copy; adapt the policies to your actual business terms.
- Update product details and gallery paths in admin. Upload new image files into `/images/` with File Manager and use their relative URL, or a trusted HTTPS image URL. An in-browser file-upload facility is not implemented.

## 6. Live acceptance checks

Local React builds and browser tests passed, and PHP source was statically parsed. **Live PHP/MySQL execution has not been verified in the supplied environment**, because PHP/MySQL were unavailable. Test the following on a staging copy before taking real sales:

1. Register, log in, edit account/address, log out and verify session/role restrictions.
2. Request and complete a real password-reset email; verify the link cannot be reused and prior authenticated sessions are rejected.
3. Add two different sizes to the cart, update quantity and apply XMAS10 on a subtotal over $150.
4. Submit a guest order and a registered-customer order. Verify USD totals and the MySQL order/item rows. Browser-edited prices must not affect the server calculation.
5. Verify stock deduction, duplicate checkout retry behavior and a final-unit stock race using two sessions.
6. Verify order tracking requires both the matching number and billing email.
7. Open admin as a customer: every protected API endpoint must reject access.
8. Edit a product, then verify the change appears after refreshing the storefront.
9. Set carrier/tracking and verify tracking updates. Cancel an order twice; stock must be restored only once.
10. Submit a contact request/review; verify admin visibility and review moderation. Make a real manual-payment verification only when funds are independently confirmed.
11. Test direct/deep URLs such as `/mens-leathers-jacket`, a product URL, `/my-account/orders`, and `/admin/orders` after a hard refresh.
12. Ensure `api/config.local.php`, SQL backups and source configuration are not publicly downloadable.

## Troubleshooting

| Problem | Check |
| --- | --- |
| Deep links return 404 | `.htaccess` uploaded; rewrite support enabled; correct domain-root upload |
| API says setup incomplete | `api/config.local.php` exists with correct prefixed DB values |
| Database unavailable | Database/user names, password, permissions, `pdo_mysql` and imports |
| CSRF/origin error | Exact HTTPS/`www` origin in `site_url`; same-origin API; clear old session cookie and reload |
| Reset email unavailable | Mail sender/domain setup and `mail_enabled`; inspect Hostinger mail/error logs |
| Admin login rejected | Registered user promoted to `admin` in the correct database |
| Store remains in preview | `/api/index.php?route=session` must return a successful configured JSON session |
| Admin preview images missing locally | Start the frontend dev server on port 5173 as well |

**Roman Urdu:** Hostinger par sirf upload package ke `public_html` ka content upload karein. phpMyAdmin mein pehle schema, phir seed SQL import karein. API config mein apni database details daalein. Apna account register karke usay SQL se admin role dein. Real payment gateway abhi connected nahi hai; live selling se pehle upar diye gaye checks zaroor complete karein.
