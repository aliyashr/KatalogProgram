-- Skema pendanaan dan ruang lingkup di dalam program (mis. BIMA Penelitian:
-- Skema Penelitian Dasar → PDP-Afirmasi, PDP, …). Ruang lingkup tampil di /program/:slug/:scope.
--
-- Bentuk: [{ "name": string, "tkt_start": 1..9|null, "tkt_end": 1..9|null,
--            "scopes": [{ "slug": string, "name": string, "description": string,
--                         "outputs": string[], "requirements": string[] }] }]
alter table public.programs
  add column if not exists schemes jsonb not null default '[]'::jsonb;

alter table public.programs
  drop constraint if exists programs_schemes_is_array;
alter table public.programs
  add constraint programs_schemes_is_array check (jsonb_typeof(schemes) = 'array');

comment on column public.programs.schemes is
  'Skema & ruang lingkup: [{ name, tkt_start, tkt_end, scopes: [{ slug, name, description, outputs[], requirements[] }] }].';
