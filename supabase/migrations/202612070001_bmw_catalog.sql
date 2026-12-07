-- Public, read-only automotive catalog. No personal records or credentials.
create table if not exists public.bmw_models (
  slug text primary key,
  name text not null,
  series text not null,
  category text not null,
  generation text not null,
  body text not null,
  powertrain text not null,
  drive text not null,
  image text not null,
  tagline text not null,
  description text not null,
  photo_credit text not null,
  photo_source text not null,
  sort_order integer not null
);
create table if not exists public.bmw_milestones (
  year integer primary key,
  title text not null,
  description text not null
);
alter table public.bmw_models enable row level security;
alter table public.bmw_milestones enable row level security;
revoke all on public.bmw_models, public.bmw_milestones from anon, authenticated;
grant select on public.bmw_models, public.bmw_milestones to anon, authenticated;
drop policy if exists "Read BMW model catalog" on public.bmw_models;
create policy "Read BMW model catalog" on public.bmw_models for select to anon, authenticated using (true);
drop policy if exists "Read BMW history" on public.bmw_milestones;
create policy "Read BMW history" on public.bmw_milestones for select to anon, authenticated using (true);
