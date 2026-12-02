# Katalog Program Riset dan Pengembangan — Ditjen Risbang

Katalog program pendanaan riset Ditjen Risbang Kemdiktisaintek. Pengunjung melihat program per
kategori, membandingkan rentang Tingkat Kesiapterapan Teknologi (TKT) 1–9, dan membuka tautan
pengajuan. Pengelola mengubah data lewat halaman admin (`/admin`).

Stack: Vite + React 18 + TypeScript, React Router, Tailwind CSS, Supabase (database + auth),
TanStack Query, Vitest. Aturan desain dan domain ada di [`CLAUDE.md`](CLAUDE.md).

## Setup lokal

Butuh Node.js 20 atau lebih baru (Netlify memakai 22).

```bash
npm install
cp .env.example .env        # lalu isi dua variabel di bawah
npm run dev                 # http://localhost:5173
```

| Perintah | Fungsi |
| --- | --- |
| `npm run dev` | Server pengembangan |
| `npm run lint` | ESLint |
| `npm run test` | Vitest (tidak menyentuh Supabase asli) |
| `npm run build` | Type-check + build produksi ke `dist/` |
| `npm run preview` | Menyajikan hasil build secara lokal |

## Environment variable

| Nama | Isi |
| --- | --- |
| `VITE_SUPABASE_URL` | Project URL, mis. `https://<PROJECT_REF>.supabase.co` |
| `VITE_SUPABASE_ANON_KEY` | **anon public** key |

Keduanya diambil dari Supabase → **Project Settings → API**. Frontend hanya memakai anon key.
**Jangan** menaruh `service_role` key di `.env`, repo, atau Netlify. Hak tulis diatur oleh RLS dan
tabel `admins` di database, bukan oleh frontend.

## Supabase

Langkah lengkap ada di [`docs/supabase-setup.md`](docs/supabase-setup.md). Ringkasnya:

1. Buat project Supabase, catat URL dan anon key.
2. Jalankan semua file di `supabase/migrations/` berurutan (`0001_…`, `0002_…`), lalu `supabase/seed.sql` di SQL Editor.
3. Matikan sign-up publik: **Authentication → Sign In / Providers → Allow new users to sign up** = off.
4. Buat akun admin (lihat bagian berikut).
5. Setelah ada migrasi baru, generate ulang tipe: `npx supabase gen types typescript --project-id <PROJECT_REF> --schema public > src/types/database.ts`.

## Menambah admin

Akun admin dibuat manual. Login saja tidak cukup: user harus terdaftar di tabel `admins`.

1. Supabase → **Authentication → Users → Add user → Create new user**. Isi email dan password,
   centang **Auto Confirm User**.
2. Salin **User UID** user tersebut.
3. Di **SQL Editor**, jalankan:

   ```sql
   insert into public.admins (user_id) values ('<USER_UID>');
   ```

4. Admin bisa masuk lewat tautan "Masuk admin" di footer atau langsung ke `/admin/login`.

Mencabut akses: `delete from public.admins where user_id = '<USER_UID>';`

## Deploy ke Netlify

Konfigurasi build sudah ada di [`netlify.toml`](netlify.toml):

- Build command: `npm run build`
- Publish directory: `dist`
- Node: 22

Langkah:

1. Netlify → **Add new site → Import an existing project**, pilih repo ini. Pengaturan build
   terbaca otomatis dari `netlify.toml`.
2. **Site configuration → Environment variables**: tambahkan `VITE_SUPABASE_URL` dan
   `VITE_SUPABASE_ANON_KEY`. Variabel ini dibaca saat build, jadi lakukan **Trigger deploy**
   setelah mengubahnya.
3. Routing SPA ditangani [`public/_redirects`](public/_redirects) (`/* /index.html 200`), sehingga
   URL seperti `/program/<slug>` bisa dibuka langsung dan di-refresh.
4. Di Supabase → **Authentication → URL Configuration**, isi **Site URL** dengan domain Netlify.

`public/robots.txt` menutup `/admin` dari mesin pencari.

## Struktur singkat

```
src/
  app/         router & providers
  components/  layout (header, footer, layout publik/admin) dan ui (Button, Modal, ...)
  features/    categories, programs, tkt, auth, admin (komponen + hooks data di api.ts)
  lib/         supabase client, status, tkt, tanggal
  hooks/       useModalParam, useDocumentMeta
  pages/       halaman publik dan admin/ (admin di-lazy-load sebagai chunk terpisah)
supabase/      migrasi, seed, uji RLS manual
docs/          mockup, setup Supabase, prompt per fase
```
