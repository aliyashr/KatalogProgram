-- =============================================================================
-- 0001_init.sql — Skema awal Katalog Program Riset dan Pengembangan
--
-- Isi:
--   1. Tabel categories, programs, admins
--   2. Fungsi public.is_admin() + trigger updated_at
--   3. Row Level Security (RLS) untuk semua tabel
--   4. Storage bucket `guides` + kebijakannya
--
-- Prinsip: hak tulis ditentukan oleh RLS + tabel admins, BUKAN sekadar "sudah login".
-- =============================================================================

create extension if not exists pgcrypto; -- gen_random_uuid() (sudah ada di Supabase, aman diulang)

-- -----------------------------------------------------------------------------
-- 1. Tabel
-- -----------------------------------------------------------------------------

create table public.categories (
  id          smallint primary key,
  slug        text not null unique,
  name        text not null,
  description text,
  sort_order  int  not null default 0,
  constraint categories_slug_check
    check (slug in ('riset-hulu', 'riset-hilir', 'pengabdian', 'talenta-riset'))
);

comment on table public.categories is '4 kategori tetap program (riset-hulu, riset-hilir, pengabdian, talenta-riset).';

create table public.programs (
  id              uuid primary key default gen_random_uuid(),
  slug            text not null unique,
  category_id     smallint not null references public.categories (id) on delete restrict,
  title           text not null,
  summary         text,                        -- deskripsi singkat untuk popup
  about           text,                        -- deskripsi detail
  goals           text[] not null default '{}',
  requirements    text[] not null default '{}',
  outputs         text[] not null default '{}',
  org             text check (org in ('risbang', 'brin')),
  unit            text,
  funding_source  text,
  funding_detail  text,
  duration        text,
  channel         text,
  tkt_start       smallint,
  tkt_end         smallint,
  open_date       date,
  close_date      date,
  is_always_open  boolean not null default false,
  apply_url       text,
  guide_url       text,
  timeline        jsonb not null default '[]'::jsonb, -- [{ "label": string, "date": "YYYY-MM-DD" }]
  is_published    boolean not null default false,
  sort_order      int not null default 0,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now(),

  constraint programs_slug_format
    check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),

  -- TKT: keduanya NULL ("Lintas TKT") ATAU keduanya 1..9 dengan start <= end.
  -- Cek IS NOT NULL eksplisit diperlukan: tanpa itu, (3, NULL) lolos karena
  -- CHECK yang bernilai NULL dianggap lulus oleh Postgres.
  constraint programs_tkt_range check (
    (tkt_start is null and tkt_end is null)
    or (
      tkt_start is not null and tkt_end is not null
      and tkt_start between 1 and 9
      and tkt_end between 1 and 9
      and tkt_start <= tkt_end
    )
  ),

  constraint programs_date_order
    check (open_date is null or close_date is null or close_date >= open_date),

  constraint programs_timeline_is_array
    check (jsonb_typeof(timeline) = 'array')
);

comment on table public.programs is 'Program pendanaan. Status pendaftaran dihitung di frontend dari open_date/close_date/is_always_open (zona Asia/Jakarta), tidak disimpan.';
comment on column public.programs.summary  is 'Deskripsi singkat untuk popup.';
comment on column public.programs.timeline is 'Array objek { label: string, date: string ISO YYYY-MM-DD }.';

create index programs_category_sort_idx  on public.programs (category_id, sort_order);
create index programs_published_idx      on public.programs (is_published) where is_published;

create table public.admins (
  user_id    uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

comment on table public.admins is 'Daftar user yang boleh menulis data. Diisi manual lewat SQL editor (service role), tidak pernah dari client.';

-- -----------------------------------------------------------------------------
-- 2. Fungsi & trigger
-- -----------------------------------------------------------------------------

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.admins where user_id = auth.uid()
  );
$$;

comment on function public.is_admin() is 'True bila auth.uid() terdaftar di public.admins. SECURITY DEFINER agar bisa membaca admins tanpa terhalang RLS.';

revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to anon, authenticated;

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

create trigger programs_set_updated_at
  before update on public.programs
  for each row execute function public.set_updated_at();

-- -----------------------------------------------------------------------------
-- 3. Grants + Row Level Security
--    Grant = batas atas operasi per role; RLS = baris mana yang boleh.
-- -----------------------------------------------------------------------------

revoke all on public.categories, public.programs, public.admins from anon, authenticated;

grant select         on public.categories to anon, authenticated;
grant update         on public.categories to authenticated;
grant select         on public.programs   to anon, authenticated;
grant insert, update, delete on public.programs to authenticated;
grant select         on public.admins     to authenticated;

alter table public.categories enable row level security;
alter table public.programs   enable row level security;
alter table public.admins     enable row level security;

-- categories ---------------------------------------------------------------
create policy "categories: semua boleh baca"
  on public.categories for select
  to anon, authenticated
  using (true);

create policy "categories: hanya admin boleh ubah"
  on public.categories for update
  to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

-- programs -----------------------------------------------------------------
create policy "programs: publik baca yang terbit"
  on public.programs for select
  to anon, authenticated
  using (is_published = true);

create policy "programs: admin baca semua"
  on public.programs for select
  to authenticated
  using ((select public.is_admin()));

create policy "programs: admin tambah"
  on public.programs for insert
  to authenticated
  with check ((select public.is_admin()));

create policy "programs: admin ubah"
  on public.programs for update
  to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

create policy "programs: admin hapus"
  on public.programs for delete
  to authenticated
  using ((select public.is_admin()));

-- admins -------------------------------------------------------------------
-- Hanya bisa melihat barisnya sendiri (dipakai frontend untuk cek "apakah saya admin").
-- Tidak ada policy insert/update/delete → semua ditolak dari client.
create policy "admins: baca baris sendiri"
  on public.admins for select
  to authenticated
  using (user_id = (select auth.uid()));

-- -----------------------------------------------------------------------------
-- 4. Storage: bucket `guides` (PDF panduan program)
--    Public bucket → file bisa diunduh lewat public URL tanpa policy SELECT.
--    Upload/ubah/hapus hanya admin.
-- -----------------------------------------------------------------------------

insert into storage.buckets (id, name, public)
values ('guides', 'guides', true)
on conflict (id) do update set public = excluded.public;

create policy "guides: admin lihat daftar file"
  on storage.objects for select
  to authenticated
  using (bucket_id = 'guides' and (select public.is_admin()));

create policy "guides: admin upload"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'guides' and (select public.is_admin()));

create policy "guides: admin ubah"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'guides' and (select public.is_admin()))
  with check (bucket_id = 'guides' and (select public.is_admin()));

create policy "guides: admin hapus"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'guides' and (select public.is_admin()));
