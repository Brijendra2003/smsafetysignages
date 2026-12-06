# SM Safety & Signages

Website and admin panel for SM Safety & Signages: a B2B catalogue with a quote basket, plus a lightweight CRM for leads, orders, proforma invoices and website content.

Stack: Next.js 16 (App Router, Cache Components), TypeScript, Tailwind CSS v4, Supabase (Postgres + Auth + RLS), Cloudinary. See [ARCHITECTURE.md](ARCHITECTURE.md) for the full design.

## Setup

1. `npm install`
2. Copy `.env.example` to `.env.local` and fill in the Supabase and Cloudinary values.
3. In Supabase → **SQL Editor**, run all of [supabase/schema.sql](supabase/schema.sql). It is safe to run again.
4. In Supabase → **Authentication → Users**, add a user (auto-confirm), then make them an admin:
   ```sql
   insert into public.admin_users (user_id, full_name)
   select id, 'Owner Name' from auth.users where email = 'owner@smsafety.in';
   ```
5. In **Authentication → Providers → Email**, turn off *Allow new users to sign up*.
6. `npm run dev`, then open http://localhost:3000. The admin panel is at http://localhost:3000/admin.

Until the database is set up, the public site shows the built-in content from `lib/seed.ts`.

## Editing content

Everything shown on the website is edited from `/admin`:

- **Products, Categories**: catalogue, images (uploaded to Cloudinary), prices, featured items
- **Hero Slides**: the round image carousel at the top of the home page. Upload images, show or hide them, drag to reorder, delete. Needs `supabase/hero-slides.sql` on databases created before this feature.
- **Clients, Testimonials**: home page trust sections
- **Settings**: phone, WhatsApp, email, address, hours, social links, announcement bar, homepage stats

Changes go live on the next page load. You don't need to rebuild.

## Loading behaviour (slow connections)

- A brand splash screen on the first visit of each session. It hides itself after 5 s even if JavaScript fails to load.
- A top progress bar during page navigation, and skeleton screens for every page (`loading.tsx`).
- Images show a shimmer until they load and fall back to a placeholder if they fail.
- A banner when the visitor is offline or on a 2G/3G/data-saver connection.
- Spinners on every form submit, upload progress bars, and optimistic toggles in the admin panel.

## Scripts

`npm run dev` · `npm run build` · `npm start` · `npm run lint`
