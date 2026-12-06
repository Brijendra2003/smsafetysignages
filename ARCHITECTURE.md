# Architecture

This document describes how the SN Safety & Signages website is built, and works as a **blueprint for building the same website for another company**. That means the same stack, folder layout, data model, security model and admin workflow, with only the brand, content and catalogue changed.

It has two parts:

- **Part A, System design.** How the pieces fit together and why.
- **Part B, Rebranding playbook.** The exact steps and files to change to launch the same system for a new company.

---

# Part A: System design

## 1. What the system is

One Next.js application serves two products:

| Product | Who uses it | Purpose |
| --- | --- | --- |
| **Public website** (`/`, `/products`, `/about`, `/contact`, `/quote`) | Prospective B2B customers | Browse a product catalogue, build a "quote basket", submit enquiries. Optimised for SEO, speed and conversion (call / WhatsApp / form). |
| **Admin dashboard** (`/admin/*`) | Company staff | A lightweight CRM and order desk: manage leads, convert them to orders, print proforma invoices, and edit all website content (catalogue, clients, testimonials, contact details, stats). |

The business model it supports: **enquiry-driven B2B sales**. There is no online checkout. Visitors request quotes, staff follow up by phone or WhatsApp, and confirmed deals become orders.

```
Visitor ──► Product pages ──► Quote basket / enquiry form ──► LEAD
                                                              │
Staff (admin) ◄── Leads inbox ◄────────────────────────────────┘
      │  call / WhatsApp, update status, notes
      ▼
  "Convert to order" ──► ORDER ──► pending → confirmed → in_production → dispatched → delivered
                                   + payment tracking + printable proforma invoice
```

## 2. Technology stack

| Layer | Choice | Notes |
| --- | --- | --- |
| Framework | **Next.js 16** (App Router, React 19.3, Turbopack) | `cacheComponents: true` (Cache Components / Partial Prerendering) and `partialPrefetching: true` in [next.config.ts](next.config.ts). Middleware is named **`proxy.ts`** in this version. |
| Language | TypeScript (strict) | Typed route props via the global `PageProps<"/route">` / `LayoutProps<"/route">` helpers. |
| Styling | **Tailwind CSS v4** | Configured CSS-first through `@theme` tokens in [app/globals.css](app/globals.css). No `tailwind.config.js`. Loaded through the `@tailwindcss/turbopack` loader. |
| Database + Auth | **Supabase** (Postgres + Supabase Auth) | `@supabase/supabase-js` and `@supabase/ssr`. All access control is enforced with Row Level Security. |
| Media | **Cloudinary** | Signed direct uploads from the browser. Delivery URLs get `f_auto,q_auto,w_*` transforms. |
| Validation | **zod v4** | Every form is validated on the server. |
| Icons | `lucide-react`, plus hand-made SVG brand icons in [components/ui/brand-icons.tsx](components/ui/brand-icons.tsx) | |
| Fonts | `next/font/google`: DM Sans (body), Bricolage Grotesque (display), Kalam (handwritten accents) | Exposed as CSS variables `--font-body`, `--font-bricolage`, `--font-kalam`. |

There is no separate backend service. All server logic runs in **Server Components, Server Actions and two Route Handlers**.

## 3. High-level architecture

```mermaid
flowchart LR
  subgraph Browser
    V[Visitor] -->|HTML / RSC| SITE[Public pages]
    V -->|localStorage| QB[(Quote basket)]
    A[Admin] --> PANEL[Admin pages]
    PANEL -->|signed upload| CLD[(Cloudinary)]
  end

  subgraph "Next.js server"
    PROXY[proxy.ts\nsession refresh + /admin gate]
    SITE --> PUB[lib/data/public.ts\n'use cache' + cacheTag]
    SITE --> ACT1[app/actions/leads.ts\nsubmitLead]
    PANEL --> DAL[lib/auth.ts\ngetAdmin / requireAdmin / adminDb]
    DAL --> ADM[lib/data/admin.ts\nadmin reads]
    PANEL --> ACT2[app/admin/actions/*\nadmin mutations]
    ACT2 -->|updateTag| PUB
    API1[/api/admin/cloudinary-signature/]
    API2[/api/admin/leads-export/]
  end

  PUB -->|anon key, no cookies| DB[(Supabase Postgres\nRLS on every table)]
  ACT1 -->|anon key, insert only| DB
  ADM -->|user session cookie| DB
  ACT2 -->|user session cookie| DB
  API1 -.->|secret stays server-side| CLD
```

Three ideas carry the whole design:

1. **Two Supabase clients, two trust levels.** Public reads and lead inserts use a cookie-less anon client, which is safe to cache. Admin work uses a cookie-bound session client, so Postgres RLS sees the real user.
2. **Public reads are cached and tag-invalidated.** The public site is effectively static. Admin mutations expire exactly the cache tags they affect, so edits appear on the next request.
3. **Defense in depth for admin.** `proxy.ts` gives a fast redirect, `requireAdmin()` re-checks in every page and action, and RLS (`is_admin()`) enforces it a third time inside the database.

## 4. Directory structure

```
app/
  layout.tsx                 Root: fonts, global metadata, viewport, <RouteSpinner/>
  globals.css                Tailwind v4 @theme tokens, utilities, animations
  error.tsx, not-found.tsx   Global error and 404 pages
  robots.ts, sitemap.ts      SEO (sitemap includes every product)
  (site)/                    PUBLIC WEBSITE (route group, shared chrome)
    layout.tsx               QuoteProvider, Preloader, TopBar, Header, Footer, WhatsApp FAB, mobile action bar
    loading.tsx
    page.tsx                 Home: sections + LocalBusiness/FAQ JSON-LD
    products/page.tsx        Catalogue with client-side filter + search (URL-synced)
    products/[slug]/page.tsx Product detail: gallery, specs, enquiry form, related, Product JSON-LD
    about/  contact/  quote/ Static content, contact form, quote basket checkout
  actions/leads.ts           PUBLIC server action: submitLead (honeypot + zod)
  admin/
    layout.tsx               Admin root (noindex, admin styling)
    login/page.tsx           Sign-in
    (panel)/                 Sidebar layout, all CRUD screens
      page.tsx               Dashboard: KPIs, 14-day leads chart, recent leads/orders
      leads/  leads/[id]  leads/new
      orders/ orders/[id] orders/new   (?lead=<id> pre-fills from a lead)
      products/ products/[id] products/new
      categories/ clients/ testimonials/ settings/
    (print)/orders/[id]/invoice/  Printable proforma invoice (no sidebar)
    actions/                 ADMIN server actions: auth, leads, orders, catalog, content
  api/admin/
    cloudinary-signature/route.ts  POST: signs a browser→Cloudinary upload
    leads-export/route.ts          GET: CSV export of filtered leads
components/
  site/    Public chrome and widgets (header, footer, lead-form, quote-provider, product-card, catalog, preloader…)
  home/    Home page sections (hero, category grid, featured, process, industries, why-us, clients, testimonials)
  ui/      Brand-neutral primitives (button, marquee, count-up, section-heading, sign-art, product-visual…)
  admin/   Admin UI kit (ui.tsx, client-ui.tsx), forms, image-uploader, leads-chart, sidebar
lib/
  site.ts            Brand constants (name, tagline, nav, standards) + whatsappLink/telLink helpers
  env.ts             Env reading + isSupabaseConfigured / isCloudinaryConfigured flags
  types.ts           Domain types + status enums (single source of truth for TS)
  validation.ts      Public zod schemas (lead) + fieldErrors()
  admin-validation.ts Admin zod schemas (product, category, order, client, testimonial, settings…)
  form-data.ts       str/bool/json/values helpers for FormData
  auth.ts            Data Access Layer for admin: getAdmin, requireAdmin, adminDb
  data/public.ts     Cached public reads ("use cache", cacheLife, cacheTag) with seed fallback
  data/admin.ts      Admin reads (session-checked, paginated, filtered)
  revalidate.ts      refreshPublic(...tags), wraps updateTag
  seed.ts            Fallback content that mirrors schema.sql seed rows
  characters.ts      Illustration/3D character slots with art briefs
  utils.ts           cn, formatINR, formatDate(Time), slugify, titleCase, initials, cldUrl
  supabase/public.ts Cookie-less anon client (safe in "use cache")
  supabase/server.ts Cookie-bound session client (request-time only)
proxy.ts             Session refresh + redirect signed-out users away from /admin and /api/admin
supabase/schema.sql  Full DB: tables, triggers, RLS policies, seed data (idempotent)
public/brand/        logo.png, logo-light.png, mark.png, icon-512.png
```

**Rules for where code goes**

- `lib/data/*` is the only place that queries Supabase for reads. Pages never build queries themselves.
- Mutations live only in `app/**/actions/*.ts` files marked `"use server"`.
- Anything that imports a Supabase client or secrets starts with `import "server-only"`.
- `components/ui` stays brand-neutral. Brand-specific copy and visuals belong in `components/site`, `components/home` and `lib/site.ts`.

## 5. Data model

All tables live in `public` and are defined in [supabase/schema.sql](supabase/schema.sql). The file is idempotent (`if not exists`, `drop … if exists`, `on conflict do nothing`), so it can be re-run safely.

```mermaid
erDiagram
  auth_users ||--o| admin_users : "is admin"
  categories ||--o{ products : contains
  leads ||--o{ orders : "converted into"
  orders ||--|{ order_items : has
  products ||--o{ order_items : "referenced by"

  categories { uuid id PK; text slug UK; text name; text tagline; text description; text image_url; int sort_order; bool is_active }
  products { uuid id PK; uuid category_id FK; text slug UK; text name; text sku; text_arr images; text_arr features; jsonb specs; numeric price "null = on request"; text unit; int min_order_qty; text badge; bool is_featured; bool is_active; int sort_order }
  leads { uuid id PK; text name; text phone; text email; text company; text city; text subject; text message; jsonb items; text source; text status; text notes }
  orders { uuid id PK; text order_number UK; uuid lead_id FK; text customer_name; text gstin; text shipping_address; text status; text payment_status; numeric subtotal; numeric tax_rate; numeric tax_amount; numeric shipping_fee; numeric total; numeric amount_paid; date expected_dispatch }
  order_items { uuid id PK; uuid order_id FK; uuid product_id FK; text product_name; int quantity; numeric unit_price; numeric line_total "generated" }
  clients { uuid id PK; text name; text logo_url; text website; int sort_order; bool is_active }
  testimonials { uuid id PK; text name; text role; text company; text quote; int rating; text avatar_url; int sort_order; bool is_active }
  hero_slides { uuid id PK; text image_url; text alt; text caption; text fit "cover | contain"; int sort_order; bool is_active }
  site_settings { int id PK "always 1"; text phone; text whatsapp; text email; text address; text map_query; text hours; text social_urls; text catalog_url; jsonb stats; text announcement }
  admin_users { uuid user_id PK; text full_name }
```

**Design decisions**

- **Enums are `text` + `check` constraints**, mirrored as `as const` arrays in [lib/types.ts](lib/types.ts) (`LEAD_STATUSES`, `LEAD_SOURCES`, `ORDER_STATUSES`, `PAYMENT_STATUSES`). If you add a status, change both places.
- **Product details are flexible**: `features text[]`, `specs jsonb` (`[{label, value}]`) and `images text[]` (first image is the cover). This lets any product type fit without schema changes.
- **`price` is nullable.** `null` means "price on request", which suits B2B catalogues.
- **Leads store a snapshot of the quote basket** in `items jsonb` (`[{product_id, name, slug, quantity}]`), so a lead stays readable after products change.
- **Order items snapshot `product_name`** and keep `product_id` as `on delete set null`, so invoices survive product deletion. `line_total` is a generated column.
- **Order numbers** come from a trigger plus a sequence: `SN-<YYYY>-<seq starting 1001>` (`set_order_number()`).
- **`site_settings` is a single row** (`id = 1`, enforced by a check constraint) that holds all contact details and homepage stats editable from the admin.
- **`updated_at`** is maintained by a shared `touch_updated_at()` trigger.
- **Soft visibility**: `is_active` on categories, products, clients, testimonials and hero slides hides rows from the public without deleting them.
- **Hero slide order** is `sort_order`, rewritten as 1..n by `reorderHeroSlides()` when the admin drags slides in `/admin/hero`. New slides go to the end.

## 6. Security model

### 6.1 Row Level Security (database layer)

RLS is enabled on **every** table. Admin status is a row in `admin_users`, checked by a `security definer` function:

```sql
create function public.is_admin() returns boolean ... as $$
  select exists (select 1 from public.admin_users where user_id = auth.uid());
$$;
```

| Table | anon / public | admin (`is_admin()`) |
| --- | --- | --- |
| categories, products, clients, testimonials, hero_slides | `select` where `is_active` | all |
| site_settings | `select` | all |
| leads | `insert` only, with check `status = 'new' and notes is null` | all |
| orders, order_items | none | all |
| admin_users | none | `select` |

Being signed in to Supabase is **not** enough. A user must also be listed in `admin_users`. Public sign-ups should be disabled in Supabase Auth.

### 6.2 Application layers (admin)

1. **[proxy.ts](proxy.ts)**, matcher `/admin/:path*` and `/api/admin/:path*`. It refreshes the Supabase session cookie with `getClaims()` and redirects signed-out users to `/admin/login?next=…`. This is a UX gate, not the security boundary.
2. **[lib/auth.ts](lib/auth.ts)** is the Data Access Layer:
   - `getAdmin()` is memoised per request with `React.cache`, calls `await connection()` so it never runs at build time, verifies claims, and looks up `admin_users`.
   - `requireAdmin()` redirects to login if the user isn't an admin.
   - `adminDb()` returns `{ admin, supabase }`. **Every admin read and every admin action starts with `await adminDb()`**.
3. **RLS** rejects anything the first two layers missed.

Route handlers (`/api/admin/*`) call `getAdmin()` and return `401` JSON rather than redirecting.

### 6.3 Other protections

- **Lead spam**: hidden honeypot field `website`. If it is filled, the action returns fake success. All fields are validated with zod (`leadSchema`), and basket items are capped at 50.
- **Login redirect**: `safeNext()` only allows `next` paths that start with `/admin` and not `//`, to block open redirects.
- **Cloudinary secret** never reaches the browser. The server signs `folder` + `timestamp` with SHA-1, and only admins can request a signature. The upload folder name is sanitised.
- **CSV export** prefixes cells that start with `= + - @` to prevent formula injection, and sends `Cache-Control: no-store`.
- **JSON-LD** escapes `<` so content can't break out of the `<script>` tag.
- **Search filters** strip `% _ , ( )` before building PostgREST `or(...)` filters (`escapeLike`).
- **Totals are computed on the server.** `saveOrder` recomputes subtotal, tax and total from the line items and ignores any client-sent totals.

## 7. Rendering, caching and data flow

### 7.1 Public reads ([lib/data/public.ts](lib/data/public.ts))

```ts
export async function getProducts() {
  "use cache";
  cacheLife("hours");
  cacheTag(TAGS.catalog);
  ...
}
```

| Function | Cache tag | Notes |
| --- | --- | --- |
| `getCategories()` | `catalog` | active only, ordered by `sort_order`, `name` |
| `getProducts()` | `catalog` | active only, hides products in inactive categories, joins category in memory |
| `getFeaturedProducts`, `getProductBySlug`, `getRelatedProducts` | (derived) | built from `getProducts()`, so there is one cached query |
| `getClients()` | `clients` | |
| `getTestimonials()` | `testimonials` | |
| `getHeroSlides()` | `hero` | active only; falls back to `seedHeroSlides` when none are visible |
| `getSettings()` | `settings` | merges the DB row over `seedSettings` field by field, so blank fields never empty the site |

**Seed fallback.** If Supabase isn't configured or a query errors, each function returns the matching export from [lib/seed.ts](lib/seed.ts). The site always renders, even on first deploy before the DB exists. `seed.ts` must mirror the seed rows in `schema.sql`.

**Cookie-less client.** `"use cache"` functions use `createPublicClient()`, which never reads cookies or headers. Request data must not be accessed inside a cached scope.

### 7.2 Invalidation ([lib/revalidate.ts](lib/revalidate.ts))

Admin actions call `refreshPublic("catalog" | "clients" | "testimonials" | "settings" | "hero")`, which calls `updateTag()` for each tag. They also call `refresh()` from `next/cache` to re-render the current admin view. The result is that **edits are live on the website on the next request**, with no rebuild.

| Mutation | Tags expired |
| --- | --- |
| product / category save, toggle, delete | `catalog` |
| client CRUD | `clients` |
| testimonial CRUD | `testimonials` |
| hero slide add, edit, toggle, reorder, delete | `hero` |
| settings save | `settings` |
| lead / order changes | none (not public) |

### 7.3 Request-time rendering and Suspense

With Cache Components on, anything that reads `params`, `searchParams`, cookies or the session must sit inside a `<Suspense>` boundary. The patterns used here:

- **Product detail**: the page component renders `<Suspense fallback={<ProductSkeleton/>}>` around an async `ProductDetails` that awaits `params`. `generateStaticParams()` prebuilds every product slug.
- **Header / admin sidebar active link**: `<Suspense fallback={<Header pathname={null}/>}>` wraps `<HeaderRoute/>`, which reads the pathname. The static shell renders immediately and the active state streams in.
- **Admin panel layout**: the shell is static. User chip and nav badges (`getNavCounts`) are each wrapped in their own Suspense.
- **Catalogue filtering** is client-side (`useSearchParams` in `ProductCatalog`) and wrapped in Suspense with a skeleton.
- `loading.tsx` exists for both `(site)` and `admin/(panel)`. `<RouteSpinner/>` in the root layout shows a top progress indicator during navigation.

### 7.4 Forms and Server Actions

Every form follows one contract:

```ts
// lib/types.ts
type ActionState = { ok: boolean; message?: string; errors?: Record<string,string>; values?: Record<string,string> };
```

- Client form: `const [state, action, pending] = useActionState(serverAction.bind(null, id), initial)`.
- Server action: `adminDb()` → parse FormData with `str/bool/json` helpers → `schema.safeParse` → on failure return `{ ok:false, errors: fieldErrors(err), values: values(formData) }` (values are echoed back so inputs keep their content) → write to DB → `refreshPublic(...)` → `redirect()` after a create, or `refresh()` plus `{ ok:true, message }` after an update.
- Create and update share one action: `saveX(id: string | null, prev, formData)`.
- Complex fields such as images, specs, order items and stats are serialised to JSON in a hidden input and parsed with `json(formData, key, fallback)`.
- Unique-slug violations are mapped to a friendly field error.

### 7.5 Public lead flow

```mermaid
sequenceDiagram
  participant V as Visitor
  participant QP as QuoteProvider (localStorage "sn-quote-v1")
  participant F as LeadForm (useActionState)
  participant A as submitLead (server action)
  participant DB as Supabase (RLS)
  V->>QP: Add to quote (product cards / detail)
  V->>F: Fill form on /quote, /contact, product page or home
  F->>A: FormData (+ items JSON, source, honeypot)
  A->>A: honeypot check → zod leadSchema
  A->>DB: insert leads {status:'new'} via anon client
  DB-->>A: ok (RLS: insert-only)
  A-->>F: { ok, message }
  F->>QP: clear basket on success
```

`source` is one of `contact | quote | product | home | manual` and records which form produced the lead.

### 7.6 Admin lead → order flow

1. **Leads list** (`/admin/leads`): filter by status, source and text search, 20 per page. CSV export uses the same filters.
2. **Lead detail**: update status and notes, see linked orders, and use one-click call / WhatsApp links.
3. **Convert**: `/admin/orders/new?lead=<id>` pre-fills customer details and basket items.
4. **saveOrder**: recomputes totals, inserts the order (the trigger assigns `order_number`), replaces `order_items`, and marks the lead `converted`.
5. **Order detail**: status pipeline, payment status and amount paid, expected dispatch date.
6. **Invoice** (`/admin/orders/[id]/invoice`, `(print)` group with no sidebar): proforma with GSTIN, line items, tax, shipping, paid and balance, and a `PrintButton`.

### 7.7 Dashboard

`getDashboard()` runs eight queries in parallel: leads per day for the last 14 days (IST calendar days), lead status distribution and conversion rate, new leads, open orders, this month's revenue and collected amount (excluding cancelled orders), active product count, and recent leads and orders. `LeadsChart` renders the 14-day bars.

## 8. Media pipeline (Cloudinary)

```
ImageUploader (client)
  1. POST /api/admin/cloudinary-signature { folder: "products" }
       → server: getAdmin() ✔, sign "folder=<base>/<sub>&timestamp=<t>" + API_SECRET (sha1)
  2. POST https://api.cloudinary.com/v1_1/<cloud>/image/upload  (file, api_key, timestamp, signature, folder)
  3. secure_url → stored in a hidden input (JSON array or single string) → saved with the form
Delivery: cldUrl(url, width) inserts "f_auto,q_auto,w_<width>,c_limit" after "/upload/"
```

- Max 8 MB per file. Accepts PNG, JPG, WebP, SVG and AVIF. Images can be reordered (the first is the cover), removed, or added by pasting a URL.
- `next.config.ts` allow-lists `res.cloudinary.com` for `next/image`.
- Base folder comes from `CLOUDINARY_UPLOAD_FOLDER`, with subfolders per entity (`products`, `categories`, `clients`, …).

## 9. Front-end design system

**Tokens** (Tailwind v4 `@theme` in [app/globals.css](app/globals.css)):

| Token family | Role |
| --- | --- |
| `canvas` | page background |
| `ink-50…900` | neutrals, text |
| `brand-50…950` | primary color (navy/blue, taken from the logo) |
| `accent-50…800` | CTA / highlight (red, taken from the logo) |
| `safety-300…500` | sparing hazard-yellow highlights |
| `success-*`, `whatsapp`, `whatsapp-dark` | status / WhatsApp |
| `font-sans` / `font-display` / `font-hand` | body / headings / handwritten accents |
| `shadow-soft` / `lift` / `cta` / `cta-brand` | elevation |

**Custom utilities**: `eyebrow`, `hand`, `container-page` (max width 80rem with responsive gutters), `hazard-stripes`, `blob`, `no-scrollbar`, `dot-grid`, `skeleton`.

**Motion language**: `anim-intro`, `anim-pop`, `anim-float`, `anim-twinkle`, `anim-draw`, `anim-pulse-ring`, `anim-glow`, `anim-modal-in`. Scroll-driven `.reveal`, `.reveal-scale`, `.parallax` and `.stagger` use `animation-timeline: view()` behind `@supports`. Marquee, button shine and hover wiggle are also provided. Everything is turned off under `prefers-reduced-motion`.

**Signature UX elements** (reuse these as-is):

- **Preloader**: server-rendered splash on the first visit of a session. An inline script skips it on repeat visits (`sessionStorage`), and a CSS failsafe hides it after 5 s even if JavaScript fails.
- **Quote basket**: `QuoteProvider` context persisted in `localStorage`, synced across tabs through the `storage` event, with a toast on add.
- **Conversion chrome**: TopBar (announcement), sticky Header with phone / WhatsApp, floating WhatsApp FAB, and a mobile bottom action bar (call / WhatsApp / quote).
- **Character slots** ([lib/characters.ts](lib/characters.ts)): hero, about, quote, contact and 404 illustrations. Each slot shows a vector fallback until `src` is set, and each carries an art brief for the illustrator.
- **SignArt / ProductVisual**: generated vector artwork so products without photos still look finished.

**Home page composition** ([app/(site)/page.tsx](app/(site)/page.tsx)): Hero → PromiseStrip → MarqueeBands → CategoryGrid → FeaturedProducts → ProcessSteps → Industries → WhyUs → Clients → Testimonials → FAQ → CtaSection.

## 10. SEO

- Root `metadata`: `metadataBase` from `NEXT_PUBLIC_SITE_URL`, a title template (`%s | <brand>`), keywords, Open Graph (locale `en_IN`, logo image), and `themeColor`.
- Per-product `generateMetadata` sets the canonical URL and OG image.
- JSON-LD: `LocalBusiness` + `FAQPage` on home, `Product` (with `Offer` when priced) on product pages.
- [app/sitemap.ts](app/sitemap.ts) lists static pages plus every active product.
- [app/robots.ts](app/robots.ts) disallows `/admin`, `/api` and `/quote`. The admin layout also sets `robots: { index: false, follow: false }`.

## 11. Configuration

| Variable | Scope | Purpose |
| --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | public | Canonical URL, sitemap, OG |
| `NEXT_PUBLIC_SUPABASE_URL` | public | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | public | Anon key (safe because of RLS) |
| `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME` | public | Cloudinary cloud |
| `CLOUDINARY_API_KEY` | server | Upload signing |
| `CLOUDINARY_API_SECRET` | server | Upload signing (never sent to the client) |
| `CLOUDINARY_UPLOAD_FOLDER` | server | Root folder for uploads |

[lib/env.ts](lib/env.ts) exposes `isSupabaseConfigured` and `isCloudinaryConfigured`. The app **degrades gracefully** without them: the public site shows seed content, the lead form asks visitors to call instead, the admin shows setup notices, and the uploader returns a 503 with a helpful message.

`NEXT_PUBLIC_*` values are baked in at build time, so rebuild after changing them.

## 12. Conventions

- Server-only modules start with `import "server-only"`.
- Route params are typed with `PageProps<"/path/[id]">` and `LayoutProps<"/path">`, and `params` / `searchParams` are **Promises** that must be awaited.
- Await `params` / `searchParams` inside a Suspense-wrapped child component, not in the page's top level, when the page should keep a static shell.
- Formatting is locale-aware through `Intl` in [lib/utils.ts](lib/utils.ts): currency `INR` (`en-IN`), time zone `Asia/Kolkata`.
- Admin list pages are paginated with `PAGE_SIZE = 20`, use the `FilterBar` and `Pagination` components, and keep filters in the URL query string.
- The admin UI kit in `components/admin/ui.tsx` (`PageHeader`, `Card`, `StatusBadge`, `EmptyState`, `Field`, `TableWrap`, `TableSkeleton`) and `client-ui.tsx` (`SubmitButton`, `FormMessage`, `ConfirmAction`, `ToggleAction`, `StatusSelect`, `Modal`) should be reused for new screens.

---

# Part B: Rebranding playbook

Follow these steps to launch the same system for **another company**. Everything in Part A stays the same. Only brand, content and locale change.

## Step 0: Gather inputs from the new company

| Input | Used in |
| --- | --- |
| Company name, short name, legal name, tagline, one-line description, founding year, service area | `lib/site.ts`, metadata, JSON-LD, preloader, footer |
| Logo (full color + light/white version), square mark, 512px app icon | `public/brand/*` |
| Two brand colors (primary + accent) and optional highlight color | `app/globals.css` `@theme` |
| Phone(s), WhatsApp number (with country code), email, full address, Google Maps query, business hours, social URLs, catalogue PDF URL | `site_settings` seed + `lib/seed.ts` |
| 3–5 trust stats (years, customers, orders, rating) | `site_settings.stats` |
| Product categories and products (name, slug, short description, features, specs, badge, featured flag) | `schema.sql` seed + `lib/seed.ts` |
| Client names / logos, 3 testimonials, FAQ entries | seed data, `components/site/faq.tsx` |
| Industry standards / certifications the company meets | `lib/site.ts` `standards` |
| Industries served, process steps, "why us" points | `components/home/sections.tsx` |
| Domain name | `NEXT_PUBLIC_SITE_URL` |
| Country, currency, tax rate, tax ID label (e.g. GSTIN / VAT) | `lib/utils.ts`, `schema.sql`, order form and invoice |

## Step 1: Clone and set up

```bash
git clone <this repo> <new-company-site>
cd <new-company-site>
rm -rf .git && git init          # fresh history for the new company
npm install
cp .env.example .env.local
```

Rename `"name"` in `package.json`.

## Step 2: Brand constants

Edit [lib/site.ts](lib/site.ts): `name`, `shortName`, `legalName`, `tagline`, `description`, `founded`, `serviceArea`, `standards`, and the default WhatsApp message in `whatsappLink()`. Also update the country-code default (`91`) if the company is outside India.

## Step 3: Visual identity

1. Replace `public/brand/logo.png`, `logo-light.png`, `mark.png`, `icon-512.png`. Keep the same file names, or update [components/site/logo.tsx](components/site/logo.tsx), the preloader and the root metadata OG image.
2. In [app/globals.css](app/globals.css) `@theme`, regenerate the `brand-*` and `accent-*` scales from the new colors. Keep the token **names**, because components reference them. Adjust or remove `safety-*` and `hazard-stripes` if the industry has no use for a hazard theme.
3. In [app/layout.tsx](app/layout.tsx), update `viewport.themeColor`, `metadata.title.default`, `keywords` and the OG locale. Optionally swap the three Google fonts and keep the CSS variable names.
4. Update the copy and art briefs in [lib/characters.ts](lib/characters.ts), then add renders to `public/characters/`.

## Step 4: Database

1. Create a new Supabase project. Never share one project between companies.
2. Edit [supabase/schema.sql](supabase/schema.sql):
   - Header comment.
   - Order number prefix in `set_order_number()`: `'SN-'` → new prefix.
   - Default `tax_rate` (`18`) if a different tax applies.
   - **Seed section**: `site_settings`, `categories`, `products`, `clients`, `testimonials`.
   - Leave tables, triggers, RLS policies and `is_admin()` **unchanged**.
3. Run the whole file in **SQL Editor**.
4. **Authentication → Users → Add user** (Auto confirm), then:
   ```sql
   insert into public.admin_users (user_id, full_name)
   select id, 'Owner Name' from auth.users where email = 'owner@newcompany.com';
   ```
5. **Authentication → Providers → Email**: disable *Allow new users to sign up*.
6. Put the URL and anon key into `.env.local`.

## Step 5: Seed fallback

Update [lib/seed.ts](lib/seed.ts) so `seedSettings`, `seedCategories`, `seedProducts`, `seedClients` and `seedTestimonials` match the new `schema.sql` seed rows. The site renders from this until Supabase is connected and whenever a query fails.

## Step 6: Page copy

| File | What to change |
| --- | --- |
| [components/home/hero.tsx](components/home/hero.tsx) | Headline, sub-copy, hero badges |
| [components/home/sections.tsx](components/home/sections.tsx) | Promise strip, marquee words, process steps, industries, why-us points, section headings |
| [components/site/faq.tsx](components/site/faq.tsx) | FAQ questions/answers (also drives FAQ JSON-LD) |
| [components/site/cta-section.tsx](components/site/cta-section.tsx), [top-bar.tsx](components/site/top-bar.tsx), [footer.tsx](components/site/footer.tsx) | CTA copy, announcement fallback, footer blurb and links |
| [components/site/preloader.tsx](components/site/preloader.tsx) | Brand name text and slogan |
| [app/(site)/page.tsx](app/(site)/page.tsx) | `LocalBusiness` JSON-LD address parts and `openingHours` |
| [app/(site)/about/page.tsx](app/(site)/about/page.tsx), [contact/page.tsx](app/(site)/contact/page.tsx), [products/page.tsx](app/(site)/products/page.tsx), [products/[slug]/page.tsx](app/(site)/products/[slug]/page.tsx) | Page copy, metadata, delivery/manufacturing claims |
| [app/not-found.tsx](app/not-found.tsx) | 404 copy |
| [app/admin/login/page.tsx](app/admin/login/page.tsx), [components/admin/login-form.tsx](components/admin/login-form.tsx), [components/admin/sidebar.tsx](components/admin/sidebar.tsx) | Admin branding |
| [app/admin/(print)/orders/[id]/invoice/page.tsx](app/admin/(print)/orders/[id]/invoice/page.tsx) | Invoice header, tax ID label, bank/payment details, terms |

## Step 7: Namespaced identifiers

These short identifiers carry the old brand prefix (`sn`). Rename them so two sites never collide on the same machine or in the same Cloudinary account:

| Where | Identifier |
| --- | --- |
| [components/site/quote-provider.tsx](components/site/quote-provider.tsx) | `STORAGE_KEY = "sn-quote-v1"` |
| [components/site/preloader.tsx](components/site/preloader.tsx), [preloader-controller.tsx](components/site/preloader-controller.tsx) | `sn-preloader` element id, `sn-preloaded` sessionStorage key |
| [app/api/admin/cloudinary-signature/route.ts](app/api/admin/cloudinary-signature/route.ts) | default folder `"sn-safety"` (also `CLOUDINARY_UPLOAD_FOLDER`) |
| [app/api/admin/leads-export/route.ts](app/api/admin/leads-export/route.ts) | CSV filename `sn-leads-<date>.csv` |
| [supabase/schema.sql](supabase/schema.sql) | order prefix `SN-` |

To find any leftovers, run this and check that nothing brand-specific remains:

```bash
grep -rniE "SN Safety|snsafety|\bsn-|Vasai|signage" app components lib supabase
```

## Step 8: Locale and market (only if not India)

| Concern | File(s) |
| --- | --- |
| Currency + number format (`formatINR`, `en-IN`) | [lib/utils.ts](lib/utils.ts), plus the `formatINR` call sites (rename to `formatMoney`) |
| Time zone (`Asia/Kolkata`) | [lib/utils.ts](lib/utils.ts), [lib/data/admin.ts](lib/data/admin.ts) (dashboard day buckets) |
| HTML `lang`, OG `locale` | [app/layout.tsx](app/layout.tsx) |
| Phone validation regex, WhatsApp country code | [lib/validation.ts](lib/validation.ts), [lib/admin-validation.ts](lib/admin-validation.ts) (`settingsSchema` hint), [lib/site.ts](lib/site.ts) |
| Product `Offer.priceCurrency` | [app/(site)/products/[slug]/page.tsx](app/(site)/products/[slug]/page.tsx) |
| Tax name / default rate / tax ID field (`gstin`) | `schema.sql`, order form, invoice |

## Step 9: Cloudinary

Create or choose a Cloudinary account, set `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` and a new `CLOUDINARY_UPLOAD_FOLDER`.

## Step 10: Verify and deploy

```bash
npm run lint
npm run build && npm start
```

Checklist:

- [ ] Home, products, product detail, about, contact and quote render with new branding and **no old-brand text**.
- [ ] With env vars removed, the site still renders from `lib/seed.ts`.
- [ ] Contact form and quote basket create a lead in Supabase (`source` set correctly). The honeypot blocks a filled `website` field.
- [ ] `/admin` redirects to login when signed out. A signed-in non-admin user is rejected.
- [ ] Editing a product, settings, client or testimonial shows on the public site on the next request.
- [ ] Image upload works and images render through `next/image`.
- [ ] Lead → Convert to order → new order number uses the new prefix → invoice prints correctly.
- [ ] CSV export downloads with the new filename.
- [ ] `/sitemap.xml` and `/robots.txt` use the new domain. JSON-LD validates in Google's Rich Results Test.

Deploy to any Next.js host (Vercel recommended). Set all env vars in the host, set `NEXT_PUBLIC_SITE_URL` to the production domain, and rebuild after any `NEXT_PUBLIC_*` change.

## Extending without breaking the architecture

- **New public content type** (e.g. projects/gallery): add table + RLS (`public read where is_active`, `admins manage`), type in `lib/types.ts`, zod schema in `lib/admin-validation.ts`, a cached reader with a new tag in `lib/data/public.ts` (+ seed fallback), an admin reader in `lib/data/admin.ts`, a server action that calls `refreshPublic("<tag>")`, and an admin screen built from `components/admin/ui.tsx`.
- **New lead or order status**: update the `check` constraint in SQL **and** the `as const` array in `lib/types.ts`, then add badge styling in `StatusBadge`.
- **New lead source** (e.g. a landing page): add it to `LEAD_SOURCES` and the SQL check, and pass `source` as a hidden field to `LeadForm`.
- Keep the three invariants: **cached public reads use the cookie-less client**, **every admin entry point calls `adminDb()`/`getAdmin()`**, and **RLS stays enabled on every table**.
