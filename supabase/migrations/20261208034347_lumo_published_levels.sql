create table public.lumo_levels (
  id integer primary key check (id > 0),
  layout jsonb not null check (jsonb_typeof(layout) = 'object'),
  published boolean not null default false
);
alter table public.lumo_levels enable row level security;
revoke all on public.lumo_levels from public, anon, authenticated;
grant select (id, layout) on public.lumo_levels to anon, authenticated;
create policy lumo_read_published on public.lumo_levels for select to anon, authenticated using (published);
insert into public.lumo_levels (id,layout,published) values
(1, '{"id":1,"name":"Луговые острова","theme":"meadow","width":82,"goal":[79,14],"ground":[[0,16],[19,14],[36,15],[54,12],[69,13]],"ledges":[[6,11,5],[14,10,5],[25,11,6],[37,10,5],[46,11,4],[57,10,5],[68,11,6]],"stars":[[3,13],[7,10],[9,10],[15,9],[17,9],[22,13],[26,10],[28,10],[32,13],[38,9],[40,9],[47,10],[49,10],[56,13],[59,9],[61,9],[64,13],[70,10],[73,10],[77,13]],"critters":[[23,23,29],[43,42,48],[72,71,77]]}'::jsonb, true),
(2, '{"id":2,"name":"Персиковый закат","theme":"sunset","width":89,"goal":[86,14],"ground":[[0,12],[15,9],[27,11],[41,11],[55,12],[70,9],[82,7]],"ledges":[[5,11,5],[11,10,5],[20,11,5],[29,10,5],[36,11,7],[48,10,6],[60,10,5],[66,11,5],[76,10,7]],"stars":[[3,13],[6,10],[8,10],[12,9],[14,9],[17,13],[21,10],[23,10],[29,9],[31,9],[36,10],[39,10],[43,13],[49,9],[52,9],[57,13],[61,9],[64,9],[68,10],[73,13],[77,9],[81,9],[85,13]],"critters":[[17,16,21],[30,28,34],[44,42,49],[59,56,64],[75,72,77]]}'::jsonb, true),
(3, '{"id":3,"name":"Лунная тропа","theme":"moon","width":97,"goal":[94,14],"ground":[[0,10],[13,10],[26,10],[39,12],[54,10],[67,12],[82,15]],"ledges":[[4,11,5],[9,10,5],[17,9,5],[22,11,6],[31,10,5],[35,11,6],[45,10,6],[51,11,5],[60,10,5],[65,11,6],[74,10,6],[80,11,5],[89,10,5]],"stars":[[3,13],[5,10],[8,10],[10,9],[12,9],[15,13],[18,8],[20,8],[23,10],[27,13],[32,9],[36,10],[38,10],[42,13],[46,9],[49,9],[52,10],[56,13],[61,9],[66,10],[71,13],[76,9],[81,10],[85,13],[90,9],[92,9]],"critters":[[16,14,20],[29,27,34],[43,41,48],[57,55,61],[72,68,76],[85,83,89]]}'::jsonb, true);
