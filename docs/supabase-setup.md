# Setup Supabase

Panduan menyiapkan database dan auth admin untuk Katalog Program.

File terkait:

| File | Isi |
| --- | --- |
| `supabase/migrations/0001_init.sql` | Tabel, fungsi `is_admin()`, trigger, RLS, bucket `guides` |
| `supabase/migrations/0002_rename_pengabdian.sql` | Ganti nama kategori Pengabdian |
| `supabase/migrations/0003_status_override.sql` | Kolom `status_override` (status dipaksa admin) |
| `supabase/migrations/0004_program_schemes.sql` | Kolom `schemes` (skema & ruang lingkup program) |
| `supabase/seed.sql` | 4 kategori, 5 program dari legacy, 16 program **data contoh** (keempat kategori) |
| `supabase/tests/rls_manual.sql` | Query uji manual RLS untuk SQL Editor |
| `supabase/tests/local_stub.sql` | Stub Supabase untuk menguji SQL di PostgreSQL biasa |

---

## 1. Buat project

1. Masuk ke <https://supabase.com/dashboard> → **New project**.
2. Pilih organisasi, isi nama project, buat password database (simpan di password manager), region **Southeast Asia (Singapore)**.
3. Setelah project siap, buka **Project Settings → API**, lalu catat:
   - **Project URL** → `VITE_SUPABASE_URL`
   - **anon public key** → `VITE_SUPABASE_ANON_KEY`
4. Buat file `.env` di root repo (sudah di-ignore git) dengan isi:

   ```dotenv
   VITE_SUPABASE_URL=https://<PROJECT_REF>.supabase.co
   VITE_SUPABASE_ANON_KEY=<anon public key>
   ```

   Restart `npm run dev` setelah mengubah `.env`.

> **Jangan pernah** menyalin `service_role` key ke `.env`, repo, atau frontend.

## 2. Jalankan migrasi dan seed

### Opsi A — SQL Editor (paling sederhana)

1. Buka **SQL Editor → New query**.
2. Tempel seluruh isi `supabase/migrations/0001_init.sql` → **Run**. Ulangi untuk `0002_…`, `0003_…`, dan `0004_…` secara berurutan (masing-masing di query baru).
3. Buka query baru, tempel isi `supabase/seed.sql` → **Run**.

Jalankan migrasi **sekali saja**, karena perintah `create table` akan error kalau dijalankan ulang. Seed aman dijalankan ulang (memakai upsert).

### Opsi B — Supabase CLI

```bash
npx supabase login
npx supabase init                 # sekali saja; membuat supabase/config.toml
npx supabase link --project-ref <PROJECT_REF>
npx supabase db push              # menjalankan supabase/migrations/*
```

Seed tidak ikut dijalankan oleh `db push`. Jalankan `seed.sql` lewat SQL Editor (Opsi A langkah 3).

### Cek hasil

```sql
select slug, name from public.categories order by sort_order;          -- 4 baris
select count(*) from public.programs;                                  -- 21
select id, public from storage.buckets where id = 'guides';            -- public = true
```

## 3. Matikan sign-up publik

**Authentication → Sign In / Providers** → matikan **Allow new users to sign up** → **Save**.

Dengan ini hanya akun yang dibuat manual oleh pengelola yang bisa login. Ingat: login saja **tidak** memberi hak tulis. Hak tulis hanya dimiliki user yang ada di tabel `admins` (langkah 5).

## 4. Buat user admin

1. **Authentication → Users → Add user → Create new user**.
2. Isi email dan password, centang **Auto Confirm User** → **Create user**.
3. Klik user tersebut, lalu salin **User UID** (format UUID).

## 5. Daftarkan user sebagai admin

Di SQL Editor (berjalan sebagai `postgres`, jadi melewati RLS):

```sql
insert into public.admins (user_id)
values ('<USER_UID>');

-- cek
select a.user_id, u.email
from public.admins a
join auth.users u on u.id = a.user_id;
```

Mencabut akses admin:

```sql
delete from public.admins where user_id = '<USER_UID>';
```

Menghapus user di Authentication otomatis menghapus barisnya di `admins` (`on delete cascade`).

## 6. Generate tipe TypeScript

Tipe DB disimpan di `src/types/database.ts` dan jangan diedit manual.

```bash
npx supabase login
npx supabase gen types typescript --project-id <PROJECT_REF> --schema public > src/types/database.ts
```

`<PROJECT_REF>` adalah bagian subdomain dari Project URL (`https://<PROJECT_REF>.supabase.co`). Jalankan ulang setiap kali ada migrasi baru.

> Di PowerShell 5.1, `>` menulis file dalam UTF-16. Jalankan perintah itu di Git Bash, atau pakai:
> `npx supabase gen types typescript --project-id <PROJECT_REF> --schema public | Out-File -Encoding utf8 src/types/database.ts`

---

## 7. Uji RLS (manual)

**Kriteria utama: user login yang bukan admin tidak boleh menambah program.**

Siapkan dua user di Authentication → Users:

- satu user yang sudah didaftarkan di `admins` (`<ADMIN_UUID>`)
- satu user biasa yang tidak ada di `admins` (`<BIASA_UUID>`)

Buka `supabase/tests/rls_manual.sql`, ganti kedua placeholder, lalu jalankan **per blok** di SQL Editor. Setiap blok diakhiri `rollback`, jadi tidak ada data yang tersimpan.

Inti ujinya:

```sql
begin;
set local role authenticated;
select set_config('request.jwt.claims',
  '{"sub":"<BIASA_UUID>","role":"authenticated"}', true);

select public.is_admin();                    -- false

insert into public.programs (slug, category_id, title)
values ('uji-rls', 1, 'Uji RLS');
-- Harus ERROR:
-- new row violates row-level security policy for table "programs"
rollback;
```

`set local role authenticated` dan `request.jwt.claims` mensimulasikan request dari frontend dengan JWT user tersebut, sehingga `auth.uid()` mengembalikan `<BIASA_UUID>`.

Hasil yang diharapkan:

| Skenario | Hasil |
| --- | --- |
| Anon `select programs` | hanya `is_published = true` |
| Anon `insert programs` | ERROR `permission denied` |
| User biasa `insert programs` | ERROR `violates row-level security policy` |
| User biasa `update`/`delete programs`, `update categories` | 0 baris |
| User biasa `select admins` | 0 baris |
| User biasa `insert admins` | ERROR `permission denied` |
| User biasa upload ke bucket `guides` | ERROR `violates row-level security policy` |
| Admin `select programs` | semua baris, termasuk draft |
| Admin `insert`/`update`/`delete programs` | berhasil |

### Uji lewat REST API (opsional, paling mirip frontend)

Login sebagai user biasa untuk mendapatkan access token, lalu coba insert:

```bash
# 1) login → ambil "access_token" dari respons
curl -s "$SUPABASE_URL/auth/v1/token?grant_type=password" \
  -H "apikey: $ANON_KEY" -H "Content-Type: application/json" \
  -d '{"email":"biasa@contoh.id","password":"..."}'

# 2) insert → harus HTTP 403, code 42501
curl -s -i "$SUPABASE_URL/rest/v1/programs" \
  -H "apikey: $ANON_KEY" -H "Authorization: Bearer <ACCESS_TOKEN>" \
  -H "Content-Type: application/json" \
  -d '{"slug":"uji-rest","category_id":1,"title":"Uji"}'
```

---

## 8. Menguji SQL secara lokal (tanpa menyentuh project remote)

### Opsi A — PostgreSQL lokal biasa (cara yang dipakai saat fase 2)

Butuh PostgreSQL ≥ 15 (`psql`, `initdb`, `pg_ctl`). Contoh di Git Bash, membuat cluster sementara di port terpisah:

```bash
PG="/c/Program Files/PostgreSQL/18/bin"
"$PG/initdb" -D /tmp/katalog-pg -U postgres -A trust -E UTF8 --locale=C
"$PG/pg_ctl" -D /tmp/katalog-pg -o "-p 54329" -l /tmp/katalog-pg.log start

PSQL="$PG/psql -h localhost -p 54329 -U postgres -d postgres -v ON_ERROR_STOP=1"
$PSQL -f supabase/tests/local_stub.sql              # stub auth/storage/role Supabase
$PSQL -1 -f supabase/migrations/0001_init.sql       # -1 = satu transaksi
$PSQL -1 -f supabase/seed.sql
$PSQL -1 -f supabase/seed.sql                       # uji seed bisa diulang

# selesai
"$PG/pg_ctl" -D /tmp/katalog-pg stop && rm -rf /tmp/katalog-pg
```

Kalau tidak ada error, SQL valid secara sintaks dan semua constraint/RLS terpasang. Untuk uji RLS lokal, buat dua baris di `auth.users` (yang satu dimasukkan ke `admins`), lalu jalankan blok-blok di `rls_manual.sql` dengan UUID tersebut.

Keterbatasan: stub hanya meniru bagian Supabase yang dipakai migrasi. Hasil di Supabase asli tetap perlu dicek (Opsi B atau langkah 7).

### Opsi B — Supabase CLI lokal (Docker)

```bash
npx supabase init          # sekali
npx supabase start         # menjalankan stack Supabase di Docker
npx supabase db reset      # menerapkan migrations/* lalu seed.sql
```

Studio lokal ada di <http://localhost:54323>. Jalankan `rls_manual.sql` di SQL Editor-nya.

---

## Catatan data seed

- **5 program legacy**: TKT dan tanggal diisi `NULL` dan ditandai `-- TODO: verifikasi` di `seed.sql`. Dua program BRIN yang di legacy tertulis "Dibuka Sepanjang Tahun" diisi `is_always_open = true` (juga perlu diverifikasi).
- **16 program contoh** (slug `contoh-*`, teks diawali `[Data contoh]`), tersebar di keempat kategori dengan rentang TKT di ketiga kelompok. Tanggalnya dihitung relatif terhadap tanggal hari ini (WIB) saat seed dijalankan, sehingga tiap kategori selalu punya program Dibuka, Akan Dibuka, dan Ditutup (beberapa "sepanjang tahun"). Jalankan ulang seed untuk menyegarkan tanggal. Hapus sebelum produksi:

  ```sql
  delete from public.programs where slug like 'contoh-%';
  ```
