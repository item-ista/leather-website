# Vercel deployment

## What is ready

The [Vercel configuration](./Frontend/vercel.json) builds both React apps and combines their static output:

- Storefront: `/`
- Administration: `/admin/`
- Product, account, category and admin deep links: SPA rewrites

The [packaging script](./scripts/package-vercel.mjs) copies only the built admin into the frontend build. It does not deploy PHP, database credentials or SQL files as public assets.

**This deployment alone is a frontend/catalog preview, not a fully connected store.** The current backend uses PHP, PDO MySQL, PHP sessions and mail. PHP is not an official Vercel Functions runtime. Community PHP runtimes exist, but this implementation is not configured or verified for serverless PHP; uploading it is not a drop-in replacement for the Hostinger setup.

## 1. Push the source project to GitHub

Create a GitHub repository and push the complete source project, including both app folders, the scripts, root package manifest and lockfile. Do not upload only the frontend folder: the Vercel build also needs the admin app and root workspace lockfile.

For example, initialize locally if the project is not already a repository:

```powershell
git init
git add .
git commit -m "Prepare storefront for Vercel"
git branch -M main
```

Then follow the new GitHub repository's instructions to add its actual remote URL and push. GitHub Desktop can do this instead of the command line.

Keep the existing ignore rules. Do not publish `node_modules`, build/release folders, environment secrets or `api/config.local.php`. The local Hostinger ZIP is not the input for this Git-based Vercel deployment.

## 2. Import the repository in Vercel

Vercel dashboard → **Add New → Project → Import Git Repository**.

Use these settings:

| Setting | Value |
| --- | --- |
| Framework Preset | Vite |
| Root Directory | `Frontend` — exact capital F |
| Install Command | `npm --prefix .. ci` |
| Build Command | `npm --prefix .. run build && node ../scripts/package-vercel.mjs` |
| Output Directory | `dist` |

The committed configuration already supplies the install/build/output values. Ensure the build can access source files outside the Root Directory, because it must build the sibling admin workspace. Choose a currently supported Node version compatible with Vite 8; this project was built locally with Node 24.

For the static preview, no database environment variables are needed. Leave `VITE_API_URL` at its default `/api`. `VITE_API_PROXY` is a local Vite development setting, not a production API proxy.

Click **Deploy**. Use the actual deployment URL returned by Vercel. Open `/admin/` on that same domain and choose **Open read-only preview**. Validate a product deep link and `/admin/products` after a hard refresh.

No Vercel deployment has been created by the local preparation work. Remote build success, production rewrites and hosting behavior must be verified on the resulting deployment.

## 3. Connect the real PHP/MySQL backend

The least disruptive option for this codebase is:

| Component | Host |
| --- | --- |
| React storefront and admin | Vercel, one public origin |
| Existing PHP API | Hostinger or another compatible PHP host |
| MySQL database | Backend host/private database service |

On Hostinger, create/import the database and configure PHP using [the backend setup guide](./HOSTINGER.md). Upload the API to a distinct HTTPS backend hostname, not the public frontend hostname that will point at Vercel. Import [schema.sql](./Database/schema.sql), then [seed.sql](./Database/seed.sql). Create your owner account and admin role as described in that guide.

Once you have the actual backend hostname, add a specific external rewrite **before** the admin and SPA catch-all rules. Replace the reserved example hostname; do not deploy this placeholder:

```json
{
  "source": "/api/:path*",
  "destination": "https://YOUR-ACTUAL-PHP-HOST/api/:path*"
}
```

Both apps should continue calling same-origin `/api/...`. The PHP `site_url` must be the exact public Vercel/custom-domain origin, not the backend hostname. Its secure host-only session cookie must survive the proxy; verify session cookies, the original request origin, CSRF, query parameters and POST bodies on the real deployment. Do not disable CSRF/origin checks to make a failed integration appear to work.

The current IP rate limiter reads the backend's direct peer address. An external proxy may make different shoppers share a rate-limit bucket. Before accepting real traffic, adapt this to a verified, trusted proxy/client-IP strategy or enforce equivalent per-client limits at the appropriate edge. Never trust arbitrary incoming forwarding headers without validating the proxy boundary.

Do not point the browser directly at an unrelated API domain without changing the authentication/CORS design: simply changing `VITE_API_URL` is insufficient for this cookie-based implementation, and the admin currently uses same-origin `/api`.

Verify real registration/login, admin authorization, database writes, order totals/stock, order tracking and password-reset delivery before treating the site as a live store. The current payment method is manual bank transfer only. Card/PayPal processing needs a separate gateway integration and verified webhooks.

## If everything must run on Vercel

That is an additional backend migration: replace/adapt the PHP API with a supported runtime (for example Node.js), use persistent external database/session storage, and integrate transactional email and payments. The current PHP database config and session files cannot simply be moved into a static deployment.

## Custom domain and plan

After the deployment works, add your domain through the project's **Settings → Domains** and apply the exact DNS records Vercel gives you. Keep the backend on its separate hostname. If you change the public origin, update the PHP `site_url` and retest authentication.

Vercel's Hobby plan is for personal, non-commercial use. Check the appropriate commercial plan before operating a business storefront; do not assume a free preview plan covers a commercial shop.

## Roman Urdu quick steps

1. Poora source project GitHub par push karein.
2. Vercel mein repository import karein aur Root Directory **Frontend** select karein.
3. Upar diye gaye build/install settings rakhein aur Deploy dabayein.
4. Is stage par website aur admin preview live honge; real accounts/orders nahi.
5. Full store ke liye PHP/MySQL backend ko Hostinger par configure karke Vercel ke `/api` proxy se connect karein.
6. Agar Hostinger bilkul use nahi karna, backend ko supported runtime mein migrate karna hoga.

## Official references

- [Vite on Vercel](https://vercel.com/docs/frameworks/frontend/vite)
- [Build settings and root directory](https://vercel.com/docs/builds/configure-a-build)
- [External rewrites](https://vercel.com/docs/routing/rewrites)
- [Functions runtimes](https://vercel.com/docs/functions/runtimes)
- [Community/custom runtime configuration](https://vercel.com/docs/functions/configuring-functions/runtime)
- [Plans and commercial-use eligibility](https://vercel.com/pricing)
