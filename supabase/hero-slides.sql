-- Hero carousel slides. Run once in the Supabase SQL Editor on a database that
-- already has schema.sql applied. Safe to run again. (schema.sql includes this too.)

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

drop trigger if exists hero_slides_touch on public.hero_slides;
create trigger hero_slides_touch before update on public.hero_slides
  for each row execute function public.touch_updated_at();

alter table public.hero_slides enable row level security;

drop policy if exists "public read active" on public.hero_slides;
create policy "public read active" on public.hero_slides for select using (is_active or public.is_admin());
drop policy if exists "admins manage" on public.hero_slides;
create policy "admins manage" on public.hero_slides for all using (public.is_admin()) with check (public.is_admin());

grant select on public.hero_slides to anon, authenticated;
grant select, insert, update, delete on public.hero_slides to authenticated;
grant all on public.hero_slides to service_role;
