-- =============================================================================
-- rls_manual.sql — Uji manual RLS. Jalankan di Supabase SQL Editor.
--
-- Ganti dua UUID di bawah (cari di Authentication → Users):
--   <ADMIN_UUID>  = user yang SUDAH ada di public.admins
--   <BIASA_UUID>  = user login biasa yang TIDAK ada di public.admins
--
-- Setiap blok memakai begin … rollback, jadi tidak ada data yang tersimpan.
-- Jalankan per blok (blok yang ERROR akan membatalkan sisa transaksinya).
-- =============================================================================

-- ---------------------------------------------------------------------------
-- A. Anon (pengunjung tanpa login)
-- ---------------------------------------------------------------------------
begin;
set local role anon;
select count(*) as anon_lihat_program from public.programs;   -- hanya yang is_published = true
select count(*) as anon_lihat_kategori from public.categories; -- 4
insert into public.programs (slug, category_id, title)
values ('uji-anon', 1, 'Uji');                                   -- HARUS ERROR: permission denied for table programs
rollback;

-- ---------------------------------------------------------------------------
-- B. User login BUKAN admin → insert ditolak RLS  ★ kriteria utama ★
-- ---------------------------------------------------------------------------
begin;
set local role authenticated;
select set_config('request.jwt.claims',
  '{"sub":"<BIASA_UUID>","role":"authenticated"}', true);
select public.is_admin() as is_admin;                            -- false
insert into public.programs (slug, category_id, title)
values ('uji-rls', 1, 'Uji RLS');                                -- HARUS ERROR: new row violates row-level security policy for table "programs"
rollback;

-- B2. User biasa: update/delete tidak mengenai baris apa pun, admins tak terbaca
begin;
set local role authenticated;
select set_config('request.jwt.claims',
  '{"sub":"<BIASA_UUID>","role":"authenticated"}', true);
update public.programs  set title = 'diretas' where true;       -- UPDATE 0
delete from public.programs where true;                          -- DELETE 0
update public.categories set name = 'diretas' where true;       -- UPDATE 0
select count(*) as lihat_admins from public.admins;             -- 0
rollback;

-- B3. User biasa tidak bisa mendaftarkan diri sebagai admin
begin;
set local role authenticated;
select set_config('request.jwt.claims',
  '{"sub":"<BIASA_UUID>","role":"authenticated"}', true);
insert into public.admins (user_id) values ('<BIASA_UUID>');    -- HARUS ERROR: permission denied for table admins
rollback;

-- B4. User biasa tidak bisa upload ke bucket guides
begin;
set local role authenticated;
select set_config('request.jwt.claims',
  '{"sub":"<BIASA_UUID>","role":"authenticated"}', true);
insert into storage.objects (bucket_id, name) values ('guides', 'uji.pdf');  -- HARUS ERROR: violates row-level security policy
rollback;

-- ---------------------------------------------------------------------------
-- C. Admin → boleh semua
-- ---------------------------------------------------------------------------
begin;
set local role authenticated;
select set_config('request.jwt.claims',
  '{"sub":"<ADMIN_UUID>","role":"authenticated"}', true);
select public.is_admin() as is_admin;                            -- true
select count(*) as admin_lihat_program from public.programs;    -- semua, termasuk draft
insert into public.programs (slug, category_id, title)
values ('uji-admin', 1, 'Uji admin') returning id, slug;         -- berhasil
update public.programs set title = 'Uji admin 2' where slug = 'uji-admin';  -- UPDATE 1
delete from public.programs where slug = 'uji-admin';            -- DELETE 1
rollback;
