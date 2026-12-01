# Katalog Program Riset dan Pengembangan — Ditjen Risbang

## Tujuan
Rewrite website katalog program (versi lama: HTML statis di `legacy/`) menjadi React SPA
dengan Supabase sebagai database + auth admin. Nilai utama produk: pengguna memahami
hubungan program dengan Tingkat Kesiapterapan Teknologi (TKT) 1–9.

## Stack (jangan diganti tanpa persetujuan)
- Vite + React 18 + TypeScript (strict)
- React Router v6 (data router tidak wajib)
- Tailwind CSS v3 dengan design token di `tailwind.config.ts`
- @supabase/supabase-js v2, @tanstack/react-query untuk fetching/cache
- react-hook-form + zod untuk form admin
- Vitest + @testing-library/react untuk test util & komponen kunci
- Deploy: Netlify (SPA redirect via `public/_redirects`)

## Sumber kebenaran desain
- Mockup di `docs/mockups/*.png` adalah layout final. JANGAN mengubah layout, urutan, atau
  struktur visualnya. Boleh menambahkan state yang tidak ada di mockup (loading, empty,
  error, hover, focus, mobile) dengan gaya yang konsisten.
- Header/nav, logo, dan footer ikuti mockup; ambil aset dari `legacy/`.
- Font utama: Google Sans (via Google Fonts, bobot 400/500/600/700). Menggantikan Poppins dari versi lama.

## Design token
- gold: #F5B800 (aksen, CTA utama, highlight) — teks di atas gold selalu navy, bukan putih
- navy-900: #0B1F3A, navy-800: #13294B, navy-700: #1E3A5F, navy-500: #3D5A85
- putih #FFFFFF; abu netral: #F4F5F7, #E5E7EB, #D9D9D9 (sel TKT tidak aktif), #6B7280 (teks sekunder)
- Status (semantik, dipakai hanya untuk status pendaftaran):
  - Dibuka: #166534 (teks putih)
  - Akan Dibuka: #8A6A00 (turunan gold, teks putih)
  - Ditutup: #7F1D1D (teks putih)
- Kontras teks minimal 4.5:1. Jangan pakai gold sebagai warna teks di atas putih.

## Aturan domain
- 4 kategori tetap: riset-hulu, riset-hilir, pengabdian, talenta-riset.
- TKT 1–9 dikelompokkan: Riset Fundamental (1–3), Riset Terapan (4–6), Pengembangan Produk (7–9).
- Program boleh tanpa TKT (tkt_start & tkt_end NULL) → tampil sebagai "Lintas TKT".
- Status pendaftaran DIHITUNG dari tanggal, tidak disimpan manual (lihat `src/lib/status.ts`).
  Perbandingan tanggal memakai zona Asia/Jakarta.
- Istilah status konsisten di seluruh UI: "Dibuka", "Akan Dibuka", "Ditutup".
- Tombol "Buat Pengajuan" membuka `apply_url` eksternal di tab baru; hanya aktif saat status Dibuka.
- Semua copy UI berbahasa Indonesia.

## Keamanan
- Frontend hanya memakai anon key (`VITE_SUPABASE_ANON_KEY`). Service role key TIDAK BOLEH
  ada di repo/frontend.
- Hak tulis ditentukan RLS + tabel `admins`, bukan sekadar "user sudah login".
- Sign-up publik di Supabase Auth dimatikan; akun admin dibuat manual.

## Konvensi kode
- Struktur: `src/{app,pages,components,features,lib,hooks,types}`.
- Komponen presentasional tidak memanggil Supabase langsung; data lewat hooks di `src/features/*/api.ts`.
- Tidak ada `any`. Tipe DB di-generate ke `src/types/database.ts`.
- Aksesibilitas: elemen interaktif pakai `<button>`/`<a>`, modal punya focus trap, Esc menutup,
  `aria-modal`, dan fokus kembali ke pemicu saat ditutup.
- Jangan klaim sesuatu sudah dites kalau belum menjalankan `npm run test` / `npm run build`.
- Setelah tiap fase: jalankan `npm run lint && npm run test && npm run build`, laporkan hasilnya.

## Struktur folder target
Ikuti struktur ini. Buat folder/file hanya saat dibutuhkan oleh fase yang sedang dikerjakan;
jangan membuat file kosong untuk fase berikutnya.

```
src/
  app/        router, providers (QueryClient)
  components/
    layout/   SiteHeader, SiteFooter, PublicLayout, AdminLayout
    ui/       Modal, Button, StatusBadge, Skeleton, EmptyState
  features/
    categories/ CategoryCard, api.ts
    programs/   OpenProgramsButton, OpenProgramsModal, ProgramModal, ProgramSections,
                ProgramTimeline, ApplyCard, ProgramInfoCard, api.ts
    tkt/        TktMap, TktHeader, ProgramRow, TktCells, TktScale
    auth/       RequireAdmin
    admin/      ProgramTable, ProgramForm, ListField, TimelineField, GuideUpload
  lib/        supabase.ts, status.ts, tkt.ts, date.ts
  hooks/      useModalParam.ts
  pages/      HomePage, CategoryPage, ProgramDetailPage, NotFound, admin/*
```
Jika perlu menyimpang dari struktur ini, jelaskan alasannya di rencana (Plan Mode) sebelum mengerjakan.