# Katalog Program Riset dan Pengembangan — Ditjen Risbang

Katalog program pendanaan riset Ditjen Risbang Kemdiktisaintek. Pengunjung melihat program per
kategori, membandingkan rentang Tingkat Kesiapterapan Teknologi (TKT) 1–9, dan membuka tautan
pengajuan. Pengelola mengubah data lewat halaman admin (`/admin`).

Stack: Vite + React 18 + TypeScript, React Router, Tailwind CSS, TanStack Query (frontend);
Express 5 + Prisma + PostgreSQL (backend). Semuanya di-hosting sendiri. Panduan pemasangan di
server ada di [docs/deploy-server.md](docs/deploy-server.md).

## Setup lokal

Butuh Node.js 20.19+ (disarankan 22) dan PostgreSQL 14+.

```bash
npm install                     # sekaligus `prisma generate`
# buat .env berisi DATABASE_URL=postgresql://USER:PASS@localhost:5432/katalog dan NODE_ENV=development
#   (variabel lain: lihat docs/deploy-server.md)
npm run db:migrate:dev          # buat tabel di database lokal
npm run db:seed                 # 4 kategori
npx tsx server/cli/create-admin.ts admin@contoh.go.id   # akun admin lokal

npm run dev:server              # API di http://localhost:3000 (atau PORT di .env)
npm run dev                     # situs di http://localhost:5173 (meneruskan /api ke PORT yang sama)
```

| Perintah | Fungsi |
| --- | --- |
| `npm run dev` / `npm run dev:server` | Server pengembangan frontend / backend |
| `npm run lint` | ESLint |
| `npm run test` | Vitest: tes frontend + backend (backend butuh database tes, lihat di bawah) |
| `npm run build` | Prisma generate, type-check, build situs (`dist/`) dan server (`dist-server/`) |
| `npm start` | Menjalankan hasil build (situs + API dalam satu proses) |
| `npm run db:migrate:dev` | Membuat migrasi baru dari `prisma/schema.prisma` (lokal) |
| `npm run db:migrate` | Menerapkan migrasi (server) |
| `npm run admin:create -- <email>` | Membuat admin atau mengganti kata sandinya (setelah build) |

## Database

Skema ada di [prisma/schema.prisma](prisma/schema.prisma), migrasi di `prisma/migrations/`.
Aturan domain ditegakkan juga di database (CHECK constraint di migrasi `0001_init`), misalnya
TKT 1–9 dengan awal ≤ akhir, format slug, dan urutan tanggal. Prisma tidak bisa menulis CHECK,
jadi saat membuat migrasi baru jangan hapus bagian SQL manual tersebut.

Tes backend memakai database terpisah yang **di-reset setiap kali tes jalan**. Isi
`.env.test` dengan `DATABASE_URL=postgresql://USER:PASS@localhost:5432/katalog_test`.
Tes menolak jalan bila host bukan lokal atau nama database tidak berakhiran `_test`.

## Keamanan

- Admin login dengan email + kata sandi (hash Argon2id). Sesi disimpan di cookie httpOnly,
  `SameSite=Lax`, dan `Secure` di produksi.
- Akun admin hanya dibuat lewat CLI di server; tidak ada pendaftaran publik.
- Setiap endpoint `/api/admin/*` memeriksa sesi di database. Request yang mengubah data wajib
  berasal dari origin situs sendiri (proteksi CSRF).
- Endpoint publik hanya mengembalikan program yang terbit dan sudah punya rentang TKT.
- Unggahan hanya menerima PDF (dicek dari isi file) maksimal 10 MB.

`public/robots.txt` menutup `/admin` dari mesin pencari.

## Struktur singkat

```
src/           frontend (React)
  app/         router & providers
  components/  layout dan ui (Button, Modal, ...)
  features/    categories, programs, tkt, auth, admin (komponen + hooks data di api.ts)
  lib/         klien API, status, tkt, tanggal, slug, skema (sebagian dipakai juga oleh server)
  pages/       halaman publik dan admin/ (admin di-lazy-load)
  types/       models.ts: bentuk data API
server/        backend Express
  routes/      public, auth, admin, guides (unggah PDF)
  auth/        password, sesi, middleware, pembatas login
  cli/         create-admin, import-from-supabase
prisma/        schema, migrasi, seed
```
