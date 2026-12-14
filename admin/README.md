# Nero Interior · Studio Console

Private back office for the Nero Interior storefront. It lives in the **`admin/` directory of the
same repository** as the shop and deploys to its **own Netlify site**, so a shopper following links
on the storefront can never reach it.

Three sections (Site Media shares the Services & Products tab):

| Section | Table | What you can do |
| --- | --- | --- |
| Hero Animation Manager | `hero_slides` | Upload on-site crew and project photos, edit the scene label and description, reorder or delete scenes. |
| Services & Products | `services`, `products` | Rename the "What We Do" job cards, add a short note, reorder them; upload real photos, correct Naira prices, flip a piece between In Stock / Made to Order / Sold Out. |
| Site Media | `site_media` | Swap the "What We Do" band's feature photo without touching the hero rotation. Empty image = the storefront keeps its bundled `public/images/workshop-bench.jpg`. |
| Leads & Orders | `customer_requests` | Read every quote and buy-now submission, filter by New Lead / Quoted / In Production / Completed, open WhatsApp with a follow-up already typed. |

## Repository layout

```
Nero-Interior/
├─ index.html, src/, public/        ← storefront
├─ supabase/schema.sql              ← tables + anonymous storefront policies
├─ supabase/visitor_leads.sql       ← welcome-dialog leads table + its policies
├─ supabase/contact_split.sql       ← keeps WhatsApp and phone as separate columns
├─ supabase/seed_service_items.sql  ← the eight "What We Do" job cards
└─ admin/                           ← this console (own package.json, own build)
   ├─ src/
   ├─ netlify.toml                  ← path filter, keeps the two sites' builds apart
   └─ supabase/admin_setup.sql      ← lead pipeline column, staff policies, Storage bucket
```

The two apps are fully independent at build time: the root Vite build never sees `admin/` (its
Tailwind globs are `./index.html` and `./src/**`), and neither bundle contains any of the other's
code or copy.

## Prerequisites

The storefront's schema must already be applied. If it is not, run `supabase/schema.sql`, then
`supabase/visitor_leads.sql` and `supabase/contact_split.sql`, then `supabase/seed_service_items.sql`
and `admin/supabase/admin_setup.sql`. All of them run against the **same** Supabase project.

Skipping `seed_service_items.sql` matters: any rows already in `services` outrank the eight names
compiled into the storefront bundle, so the old four-card list would keep showing in production.

## 1. Environment

```bash
cd admin
cp .env.example .env
```

Fill in the two values from **Supabase → Project Settings → API**:

```
VITE_SUPABASE_URL=https://<project-ref>.supabase.co
VITE_SUPABASE_ANON_KEY=<anon key>
```

`.env` is git-ignored and Vite inlines these at build time, so the anon key ends up in the public
bundle. That is expected and safe here: every write in the console is gated by RLS policies that
require a signed-in `authenticated` session, not by the key.

## 2. Supabase setup

1. **SQL** — paste `admin/supabase/admin_setup.sql` into the SQL editor and run it. It adds
   `customer_requests.status`, grants the signed-in studio role read/write on the catalogue and
   leads, and creates the public `nero-catalogue` Storage bucket.
2. **Auth user** — Authentication → Users → *Add user*. Enter the studio email, set a password, and
   tick **Auto Confirm User**. Without confirmation the login fails with *"Email not confirmed"*.
3. **Lock it down** — Authentication → Providers → Email: either keep "Confirm email" off for this
   invite-only console, or accept that each new staff login must click a confirmation link. Only the
   emails you create can see any lead data.

## 3. Run locally

```bash
cd admin
npm install
npm run dev      # http://localhost:5299
npm run build    # emits admin/dist
```

## 4. Deploy to Netlify

You now have **one repository and two Netlify sites**. The storefront site already exists and
points at the repository root — leave it alone.

1. Netlify → *Add a new site* → *Import an existing project* → pick `Nero-Interior` again. Same repo,
   second site is fine.
2. In the deploy settings set **Base directory** to `admin`. Netlify then installs and builds inside
   `admin/`, and `admin/netlify.toml` supplies `npm run build` with `dist` as the publish directory.
3. Environment variables for **this site only**: `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`,
   with the same values as the storefront. Rebuild after saving.
4. Site configuration → Domain management → rename to **admin-nerointerior** (giving
   `admin-nerointerior.netlify.app`), or attach a custom domain such as `admin.nerointerior.com`.

### Why the path filter matters

Netlify triggers a build for every push to a branch, so without a filter a storefront-only commit
would also rebuild and re-publish the console. `admin/netlify.toml` sets

```toml
ignore = "git diff --quiet $CACHED_COMMIT_REF $COMMIT_REF -- admin/"
```

which skips the console's build unless files under `admin/` actually changed. The storefront has no
such filter, so an `admin/`-only commit still rebuilds the shop — harmless, just a wasted build. If
you want that suppressed too, add a `netlify.toml` at the repository root with the same
`ignore` line listing the storefront paths.

## Notes on the data contract

- **Hero descriptions.** The storefront no longer renders a caption line under the headline, so the
  console edits `alt` as the scene description. It is still worth filling in — it is what screen
  readers announce and what search engines index.
- **Image paths.** Anything you upload becomes a full `https://…supabase.co/storage/v1/object/public/…`
  URL. The storefront's `toImageUrl` passes full URLs through untouched, so uploaded photos render
  with no further work. Bare filenames still resolve to `/images/<name>` on the storefront host,
  which is how the original bundled photography is addressed.
- **Sold out.** Stock status lives in `products.tag`. The storefront reads that field verbatim, so
  the values in `admin/src/lib/constants.js` (`In Stock`, `Made to Order`, `Sold Out`) must stay
  aligned with what `src/data/catalog.js` expects.
- **Category slugs.** `products.category` must match one of the storefront's `CATEGORIES` ids
  (`sofas`, `consoles`, `tables`) or the piece only appears under the "All" tab.
- **Leads.** `customer_requests` is insert-only for anonymous visitors. Anon cannot read it back —
  that is the whole reason the console needs a real login.
