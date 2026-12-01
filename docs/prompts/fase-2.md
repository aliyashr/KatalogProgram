Baca CLAUDE.md. Buat migrasi SQL di `supabase/migrations/0001_init.sql` dan seed di
`supabase/seed.sql`. Jangan jalankan apa pun ke project Supabase remote; saya yang menjalankan.

Skema:
- `categories`: id smallint PK, slug text unique, name text, description text, sort_order int.
- `programs`:
  id uuid PK default gen_random_uuid(), slug text unique not null, category_id smallint FK,
  title text not null, summary text (deskripsi singkat untuk popup), about text (detail),
  goals text[] default '{}', requirements text[] default '{}', outputs text[] default '{}',
  org text check (org in ('risbang','brin')), unit text, funding_source text, funding_detail text,
  duration text, channel text,
  tkt_start smallint null, tkt_end smallint null,
  constraint: keduanya NULL atau keduanya 1..9 dengan tkt_start <= tkt_end,
  open_date date null, close_date date null, is_always_open boolean default false,
  constraint: close_date >= open_date bila keduanya ada,
  apply_url text, guide_url text,
  timeline jsonb default '[]' (array {label: string, date: string(ISO)}),
  is_published boolean default false, sort_order int default 0,
  created_at, updated_at (trigger auto-update).
- `admins`: user_id uuid PK references auth.users on delete cascade.
- Fungsi `public.is_admin()` returns boolean, security definer, set search_path = public,
  cek auth.uid() ada di `admins`.

RLS (aktifkan di semua tabel):
- categories: select untuk anon & authenticated; update hanya is_admin().
- programs: select untuk anon hanya is_published = true; select/insert/update/delete penuh untuk is_admin().
- admins: select hanya untuk baris milik sendiri; tidak ada insert/update/delete dari client.
- Storage bucket `guides` (public read), upload/update/delete hanya is_admin().

Seed:
- 4 kategori: riset-hulu, riset-hilir, pengabdian, talenta-riset, dengan deskripsi:
  Riset Hulu — Program yang berfokus pada riset fundamental dan pengembangan pengetahuan dasar.
  Riset Hilir — Program yang berfokus pada riset terapan, pengembangan prototipe, hilirisasi, dan pemanfaatan hasil riset.
  Pengabdian — Program yang berfokus pada penerapan hasil riset dan kontribusi kepada masyarakat.
  Talenta Riset — Program yang berfokus pada pengembangan kapasitas, kompetensi, dan ekosistem talenta riset.
- Migrasikan 5 program dari array `programs` di `legacy/index.html`. Petakan kategori lama:
  fundamental → riset-hulu, pengabdian → pengabdian, hilirisasi → riset-hilir, talenta → talenta-riset.
  TKT & tanggal tidak ada di data lama: isi NULL dan beri komentar `-- TODO: verifikasi`.
- Tambahkan 4 program contoh di Riset Hulu sesuai mockup Frame 2 (Penelitian Reguler BIMA TKT 1–4,
  Penelitian Kerja Sama antar Perguruan Tinggi TKT 1–4, Pendanaan Riset Pembangunan Berkelanjutan
  TKT 1–9, Pusat Unggulan Iptek Perguruan Tinggi (PUI-PT) TKT 1–9) dengan tanggal yang menghasilkan
  status Dibuka/Dibuka/Akan Dibuka/Ditutup. Tandai sebagai data contoh.

Tambahkan juga `docs/supabase-setup.md`: langkah membuat project, menjalankan migrasi,
mematikan sign-up publik, membuat user admin, lalu insert user_id-nya ke tabel admins,
serta cara generate tipe (`supabase gen types typescript`).

Kriteria selesai: SQL valid secara sintaks (jelaskan cara saya mengujinya); RLS menolak
insert dari user login yang bukan admin — tulis query uji manualnya di docs.