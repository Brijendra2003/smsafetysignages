-- =====================================================================
-- SM Safety & Signages: full database schema
-- Tables, triggers, Row Level Security policies and seed data.
-- Idempotent: safe to run again in the Supabase SQL editor.
-- =====================================================================

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------
-- Shared helpers
-- ---------------------------------------------------------------------
create or replace function public.touch_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ---------------------------------------------------------------------
-- Admin users (a signed-in user is an admin only if listed here)
-- ---------------------------------------------------------------------
create table if not exists public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  created_at timestamptz not null default now()
);

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (select 1 from public.admin_users where user_id = auth.uid());
$$;

-- ---------------------------------------------------------------------
-- Catalogue
-- ---------------------------------------------------------------------
create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  tagline text,
  description text,
  image_url text,
  sort_order int not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  category_id uuid references public.categories(id) on delete set null,
  slug text not null unique,
  name text not null,
  sku text,
  short_description text,
  description text,
  images text[] not null default '{}',
  features text[] not null default '{}',
  specs jsonb not null default '[]'::jsonb,
  price numeric(12,2),                       -- null = price on request
  unit text default 'piece',
  min_order_qty int not null default 1,
  badge text,
  is_featured boolean not null default false,
  is_active boolean not null default true,
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists products_category_idx on public.products(category_id);

-- ---------------------------------------------------------------------
-- Leads
-- ---------------------------------------------------------------------
create table if not exists public.leads (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  phone text not null,
  email text,
  company text,
  city text,
  subject text,
  message text,
  items jsonb not null default '[]'::jsonb,
  source text not null default 'contact' check (source in ('contact','quote','product','home','manual')),
  status text not null default 'new' check (status in ('new','contacted','quoted','converted','lost')),
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists leads_created_idx on public.leads(created_at desc);
create index if not exists leads_status_idx on public.leads(status);

-- ---------------------------------------------------------------------
-- Orders
-- ---------------------------------------------------------------------
create sequence if not exists public.order_number_seq start 1001;

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number text unique,
  lead_id uuid references public.leads(id) on delete set null,
  customer_name text not null,
  phone text,
  email text,
  company text,
  gstin text,
  billing_address text,
  shipping_address text,
  status text not null default 'pending'
    check (status in ('pending','confirmed','in_production','dispatched','delivered','cancelled')),
  payment_status text not null default 'unpaid' check (payment_status in ('unpaid','partial','paid','refunded')),
  subtotal numeric(12,2) not null default 0,
  tax_rate numeric(5,2) not null default 18,
  tax_amount numeric(12,2) not null default 0,
  shipping_fee numeric(12,2) not null default 0,
  total numeric(12,2) not null default 0,
  amount_paid numeric(12,2) not null default 0,
  expected_dispatch date,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists orders_created_idx on public.orders(created_at desc);

create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id uuid references public.products(id) on delete set null,
  product_name text not null,
  quantity int not null check (quantity > 0),
  unit_price numeric(12,2) not null default 0,
  line_total numeric(12,2) generated always as (quantity * unit_price) stored
);
create index if not exists order_items_order_idx on public.order_items(order_id);

create or replace function public.set_order_number()
returns trigger language plpgsql as $$
begin
  if new.order_number is null then
    new.order_number := 'SM-' || to_char(now(), 'YYYY') || '-' || nextval('public.order_number_seq');
  end if;
  return new;
end;
$$;

drop trigger if exists orders_set_number on public.orders;
create trigger orders_set_number before insert on public.orders
  for each row execute function public.set_order_number();

-- ---------------------------------------------------------------------
-- Website content
-- ---------------------------------------------------------------------
create table if not exists public.clients (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  logo_url text,
  website text,
  sort_order int not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.testimonials (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  role text,
  company text,
  quote text not null,
  rating int not null default 5 check (rating between 1 and 5),
  avatar_url text,
  sort_order int not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.site_settings (
  id int primary key default 1 check (id = 1),
  phone text,
  whatsapp text,
  email text,
  address text,
  map_query text,
  hours text,
  facebook_url text,
  instagram_url text,
  linkedin_url text,
  youtube_url text,
  catalog_url text,
  stats jsonb not null default '[]'::jsonb,
  announcement text,
  updated_at timestamptz not null default now()
);

-- Home page hero carousel
create table if not exists public.hero_slides (
  id uuid primary key default gen_random_uuid(),
  image_url text not null,
  alt text,
  caption text,
  fit text not null default 'cover' check (fit in ('cover', 'contain')),
  sort_order int not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- updated_at triggers
do $$
declare t text;
begin
  foreach t in array array['categories','products','leads','orders','clients','testimonials','site_settings','hero_slides'] loop
    execute format('drop trigger if exists %I_touch on public.%I', t, t);
    execute format('create trigger %I_touch before update on public.%I for each row execute function public.touch_updated_at()', t, t);
  end loop;
end $$;

-- ---------------------------------------------------------------------
-- Row Level Security
-- ---------------------------------------------------------------------
alter table public.admin_users   enable row level security;
alter table public.categories    enable row level security;
alter table public.products      enable row level security;
alter table public.leads         enable row level security;
alter table public.orders        enable row level security;
alter table public.order_items   enable row level security;
alter table public.clients       enable row level security;
alter table public.testimonials  enable row level security;
alter table public.site_settings enable row level security;
alter table public.hero_slides   enable row level security;

-- admin_users: admins can read the list; nobody writes through the API
drop policy if exists "admins read admin_users" on public.admin_users;
create policy "admins read admin_users" on public.admin_users for select using (public.is_admin());

-- public content: read active rows, admins manage everything
do $$
declare t text;
begin
  foreach t in array array['categories','products','clients','testimonials','hero_slides'] loop
    execute format('drop policy if exists "public read active" on public.%I', t);
    execute format('create policy "public read active" on public.%I for select using (is_active or public.is_admin())', t);
    execute format('drop policy if exists "admins manage" on public.%I', t);
    execute format('create policy "admins manage" on public.%I for all using (public.is_admin()) with check (public.is_admin())', t);
  end loop;
end $$;

drop policy if exists "public read settings" on public.site_settings;
create policy "public read settings" on public.site_settings for select using (true);
drop policy if exists "admins manage settings" on public.site_settings;
create policy "admins manage settings" on public.site_settings for all using (public.is_admin()) with check (public.is_admin());

-- leads: anyone may submit a new lead, only admins read or change them
drop policy if exists "public insert leads" on public.leads;
create policy "public insert leads" on public.leads for insert
  with check (status = 'new' and notes is null);
drop policy if exists "admins manage leads" on public.leads;
create policy "admins manage leads" on public.leads for all using (public.is_admin()) with check (public.is_admin());

-- orders: admins only
drop policy if exists "admins manage orders" on public.orders;
create policy "admins manage orders" on public.orders for all using (public.is_admin()) with check (public.is_admin());
drop policy if exists "admins manage order_items" on public.order_items;
create policy "admins manage order_items" on public.order_items for all using (public.is_admin()) with check (public.is_admin());

grant usage on sequence public.order_number_seq to authenticated;

-- ---------------------------------------------------------------------
-- Table privileges for the API roles.
-- Newer Supabase projects no longer grant these automatically; without them every
-- API request fails with "permission denied for table". RLS above still decides
-- which rows each role can see or change.
-- ---------------------------------------------------------------------
grant usage on schema public to anon, authenticated, service_role;

-- Visitors: read the public catalogue and content, submit enquiries
grant select on public.categories, public.products, public.clients, public.testimonials, public.site_settings, public.hero_slides to anon, authenticated;
grant insert on public.leads to anon, authenticated;

-- Signed-in users (RLS limits writes to admins)
grant select, insert, update, delete on
  public.categories, public.products, public.leads, public.orders, public.order_items,
  public.clients, public.testimonials, public.site_settings, public.hero_slides
to authenticated;
grant select on public.admin_users to authenticated;

-- Server-side secret key
grant all on all tables in schema public to service_role;
grant usage, select on all sequences in schema public to service_role;

-- ---------------------------------------------------------------------
-- Seed data (mirrors lib/seed.ts)
-- ---------------------------------------------------------------------
insert into public.site_settings (id, phone, whatsapp, email, address, map_query, hours, stats, announcement)
values (
  1, '+91 98765 43210', '919876543210', 'info@smsafety.in', 'Mumbai, Maharashtra, India', 'Mumbai, Maharashtra',
  'Mon – Sat, 9:00 AM – 6:00 PM',
  '[{"value":"5+","label":"Years of excellence"},{"value":"500+","label":"Happy customers"},{"value":"1,000+","label":"Orders fulfilled"},{"value":"4.9★","label":"Google rating"}]',
  'Bulk orders dispatched in 48–72 hrs · Pan-India delivery · ISO 7010 compliant signs'
) on conflict (id) do nothing;

insert into public.categories (id, slug, name, tagline, description, sort_order) values
  ('11111111-1111-4111-8111-000000000001','safety-signages','Safety Signages','ISO 7010 & IS 9457 compliant','High-visibility prohibition, mandatory, warning and safe-condition signs for factories, offices, sites and ships.',1),
  ('11111111-1111-4111-8111-000000000002','exit-lights','Emergency & Exit Lights','LED with long battery backup','LED exit signs and emergency lights that switch on the moment power fails.',2),
  ('11111111-1111-4111-8111-000000000003','photoluminescent-signages','Glow Signs','Glows in the dark, no power needed','Photoluminescent escape signs and way-finding strips that glow for 8+ hours.',3),
  ('11111111-1111-4111-8111-000000000004','fire-safety-signs','Fire Safety Signs','Mark every extinguisher & hydrant','Fire equipment, fire exit and fire action signs ready for your fire NOC inspection.',4),
  ('11111111-1111-4111-8111-000000000005','evacuation-plans','Evacuation Plans','Custom drawn for your floor','Floor-wise evacuation maps and assembly point signs, drawn from your actual layout.',5),
  ('11111111-1111-4111-8111-000000000006','safety-tapes','Safety Tapes','Mark hazards, lanes and steps','Hazard warning, anti-skid and floor marking tapes for plants and warehouses.',6)
on conflict (id) do nothing;

insert into public.products (id, category_id, slug, name, short_description, features, specs, price, unit, min_order_qty, badge, is_featured, sort_order) values
  ('22222222-2222-4222-8222-000000000001','11111111-1111-4111-8111-000000000002','emergency-exit-light','LED Emergency Exit Light','Double-sided LED exit sign with 3-hour battery backup, ready for fire NOC.',
    array['3 hrs battery backup','BIS certified','Single or double sided','Wall or ceiling mount'],
    '[{"label":"Battery backup","value":"3 hours"},{"label":"Input","value":"230V AC"},{"label":"Body","value":"Aluminium / ABS"}]',2400,'piece',10,'Best Seller',true,1),
  ('22222222-2222-4222-8222-000000000002','11111111-1111-4111-8111-000000000002','twin-beam-emergency-light','Twin Beam Emergency Light','Two adjustable LED heads that flood corridors and stairwells during outages.',
    array['Adjustable LED heads','Auto switch-on','4 hrs backup'],'[{"label":"Battery backup","value":"4 hours"},{"label":"Lamp","value":"2 × 3W LED"}]',null,'piece',1,null,true,2),
  ('22222222-2222-4222-8222-000000000003','11111111-1111-4111-8111-000000000002','bulkhead-emergency-light','Bulkhead Emergency Light','IP65 rugged bulkhead for basements, plant rooms and outdoor walkways.',
    array['IP65 weatherproof','Impact resistant','3 hrs backup'],'[{"label":"Protection","value":"IP65"}]',null,'piece',1,'IP65',false,3),
  ('22222222-2222-4222-8222-000000000004','11111111-1111-4111-8111-000000000001','prohibition-signs','Prohibition Signs','Red circle-and-slash signs for no smoking, no entry, no open flame and more.',
    array['ISO 7010 symbols','Sunboard, ACP or vinyl','Custom sizes'],'[{"label":"Material","value":"Sunboard / ACP / Vinyl"},{"label":"Sizes","value":"A5 to A2, or custom"}]',null,'piece',1,'Best Seller',true,4),
  ('22222222-2222-4222-8222-000000000005','11111111-1111-4111-8111-000000000001','warning-signs','Warning Signs','Yellow hazard triangles for electrical, chemical, forklift and slippery-floor risks.',
    array['IS 9457 colours','UV-resistant print','Indoor & outdoor'],'[{"label":"Material","value":"Sunboard / ACP / Aluminium"}]',null,'piece',1,null,true,5),
  ('22222222-2222-4222-8222-000000000006','11111111-1111-4111-8111-000000000001','mandatory-signs','Mandatory PPE Signs','Blue mandatory signs for helmets, goggles, gloves, shoes and ear protection.',
    array['ISO 7010 pictograms','Bilingual options','Any size'],'[{"label":"Material","value":"Sunboard / ACP / Vinyl"}]',null,'piece',1,null,false,6),
  ('22222222-2222-4222-8222-000000000007','11111111-1111-4111-8111-000000000001','emergency-direction-signs','Emergency Direction Signs','Green arrow and running-man signs that guide people to the nearest exit.',
    array['Left, right, up & down arrows','Glow option','Ceiling or wall mount'],'[{"label":"Material","value":"Acrylic / Photoluminescent"}]',null,'piece',1,null,false,7),
  ('22222222-2222-4222-8222-000000000008','11111111-1111-4111-8111-000000000003','glow-in-dark-exit-signs','Glow-in-Dark Exit Signs','Photoluminescent running-man exit signs that glow for 8+ hours without power.',
    array['Glows 8+ hours','No wiring needed','ISO 7010 symbol'],'[{"label":"Glow time","value":"8+ hours"},{"label":"Material","value":"Photoluminescent PVC"}]',null,'piece',1,'Best Seller',true,8),
  ('22222222-2222-4222-8222-000000000009','11111111-1111-4111-8111-000000000003','photoluminescent-wayfinding-strips','Glow Way-finding Strips','Low-level glow strips for corridors and staircases, visible in smoke and blackout.',
    array['Self-adhesive','Arrow or plain','Rolls & strips'],'[{"label":"Width","value":"25 mm, 50 mm"}]',null,'metre',1,null,false,9),
  ('22222222-2222-4222-8222-000000000010','11111111-1111-4111-8111-000000000004','fire-extinguisher-signs','Fire Extinguisher Signs','Red fire equipment signs to mark extinguishers, hydrants and hose reels.',
    array['ISO 7010 F-series','Glow option','Projecting or flat'],'[{"label":"Material","value":"Sunboard / Photoluminescent"}]',null,'piece',1,null,true,10),
  ('22222222-2222-4222-8222-000000000011','11111111-1111-4111-8111-000000000004','fire-exit-door-signs','Fire Exit Door Signs','Fire exit, keep clear and push-bar signs for every escape door.',
    array['NBC 2016 ready','Bilingual options','Self-adhesive'],'[{"label":"Material","value":"Vinyl / Acrylic"}]',null,'piece',1,null,false,11),
  ('22222222-2222-4222-8222-000000000012','11111111-1111-4111-8111-000000000005','floor-wise-evacuation-plans','Floor-wise Evacuation Plans','Custom drawn evacuation maps for each floor with "You are here" markers.',
    array['Drawn from your layout','Glow or standard print','Acrylic frame option'],'[{"label":"Size","value":"A3 / A2 / custom"}]',null,'piece',1,'Custom',true,12),
  ('22222222-2222-4222-8222-000000000013','11111111-1111-4111-8111-000000000005','assembly-point-signs','Assembly Point Signs','Pole and wall mounted assembly point signs, readable from a distance.',
    array['Reflective option','Pole kit available','Weatherproof'],'[{"label":"Material","value":"Aluminium / ACP"}]',null,'piece',1,null,false,13),
  ('22222222-2222-4222-8222-000000000014','11111111-1111-4111-8111-000000000006','hazard-warning-tapes','Hazard Warning Tapes','Black-yellow and red-white striped tapes for edges, pillars and danger zones.',
    array['Strong adhesive','Tear resistant','Bulk rolls'],'[{"label":"Width","value":"48 mm, 72 mm"},{"label":"Length","value":"30 m roll"}]',null,'roll',1,null,true,14),
  ('22222222-2222-4222-8222-000000000015','11111111-1111-4111-8111-000000000006','anti-skid-tapes','Anti-Skid Tapes','Gritted anti-slip tapes for ramps, stairs and wet areas.',
    array['Heavy-duty grit','Indoor & outdoor','Multiple colours'],'[{"label":"Width","value":"25 mm, 50 mm"}]',null,'roll',1,null,false,15),
  ('22222222-2222-4222-8222-000000000016','11111111-1111-4111-8111-000000000006','floor-marking-tapes','Floor Marking Tapes','PVC lane marking tapes for aisles, forklift paths and 5S zones.',
    array['Yellow, white, red, green','Abrasion resistant'],'[{"label":"Width","value":"48 mm, 72 mm"}]',null,'roll',1,null,false,16)
on conflict (id) do nothing;

insert into public.clients (id, name, sort_order) values
  ('33333333-3333-4333-8333-000000000001','Metro Rail Project',1),
  ('33333333-3333-4333-8333-000000000002','Pharma Plant, Tarapur',2),
  ('33333333-3333-4333-8333-000000000003','Logistics Park, Bhiwandi',3),
  ('33333333-3333-4333-8333-000000000004','Commercial Tower, Thane',4),
  ('33333333-3333-4333-8333-000000000005','Hospital Group, Mumbai',5),
  ('33333333-3333-4333-8333-000000000006','Construction Major',6)
on conflict (id) do nothing;

insert into public.testimonials (id, name, role, company, quote, rating, sort_order) values
  ('44444444-4444-4444-8444-000000000001','Rahul M.','Facility Manager','Logistics park, Bhiwandi','They surveyed our warehouse, drew the evacuation plans and installed 300+ signs in a week. Our fire NOC audit went through first time.',5,1),
  ('44444444-4444-4444-8444-000000000002','Priya N.','EHS Officer','Pharma plant, Tarapur','The glow signs are bright and well finished. Pricing was clear from the first quote and dispatch was within 3 days.',5,2),
  ('44444444-4444-4444-8444-000000000003','Sandeep K.','Project Engineer','Commercial tower, Thane','Ordered exit lights and floor tapes in bulk. Good quality, responsive team, and they replaced a faulty unit without any fuss.',5,3)
on conflict (id) do nothing;

-- ---------------------------------------------------------------------
-- Make yourself an admin (run after creating the user in Auth → Users):
--   insert into public.admin_users (user_id, full_name)
--   select id, 'Owner Name' from auth.users where email = 'owner@smsafety.in';
-- ---------------------------------------------------------------------
