# Katalog Program Riset dan Pengembangan — Ditjen Risbang

## Tujuan
Rewrite website katalog program (versi lama: HTML statis, sudah dihapus dari repo; lihat riwayat git) menjadi React SPA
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
- Warna di mockup masih low-fi (abu/kuning wireframe) — ikuti layout-nya, BUKAN warnanya.
  Kartu & panel: putih dengan border `#E5E7EB`, bukan abu. Warna ikuti design token di bawah.
- Header/nav, logo, dan footer ikuti mockup; aset logo ada di `src/assets/logos/`.
- Pengecualian atas permintaan pemilik produk: popup "Pendaftaran sedang dibuka" (mockup 05) bukan
  tabel, melainkan kartu ringkasan program yang disusun ke samping
  dan digulir horizontal. Tiap elemen kartu menempati baris CSS subgrid sendiri agar sejajar
  antarkartu: kategori, judul, status/tenggat, deskripsi singkat, Ketentuan Umum (kolom requirements; bukan Tujuan;
  maks 3), TKT, lalu tombol Detail (garis navy) + Ajukan Proposal (gold, `apply_url` di tab baru). Header popup putih (judul
  navy, jumlah program tebal), latar daftar putih, kartu berborder gold (2px) + `shadow-panel`, tanpa nama tahapan TKT.
- Pengecualian lain: peta TKT di halaman kategori (mockup 02/03) berupa tabel simetris
  (`features/tkt/TktTable`, desktop): kolom kiri judul + chip status soft (tanpa label "TKT x–y"),
  baris terpisah, kolom menyatu (`border-separate border-spacing-x-0 border-spacing-y-2`), tiap
  baris satu strip bersudut kecil `rounded-md` dengan garis tipis hanya di awal kelompok 1/4/7:
  header satu strip navy-900 ("Program" di tengah; tiap kelompok: label gold + angka putih di
  bawahnya), sel dalam rentang biru lembut
  `tkt.range` #E6ECF5 + lingkaran navy bercentang, di luar rentang abu #F4F5F7; panel putih
  `rounded-xl` ber-`shadow-panel`. Mobile: kartu dengan `TktScale`.
  Tanpa nomor urut, bar mini, atau simbol tambahan, kecuali label kecil "ENTRY" di bawah centang TKT
  terendah dan "TARGET" di bawah centang TKT tertinggi (atas permintaan pemilik produk; keterangannya
  di `TktHeader`; kartu mobile menulis "TKT entry x · TKT target y"). Fungsinya membandingkan TKT antarprogram.
  Hover/fokus baris: garis navy tipis, latar judul biru lembut, judul bergaris bawah, sel rentang
  `tkt.range-hover`, dan teks "Klik untuk melihat detail program" di samping chip status.
- Popup program (mockup 04) DIHAPUS atas permintaan pemilik produk: klik program di tabel/kartu TKT
  langsung ke `/program/:slug`. Tautan lama `?program=<slug>` dialihkan ke halaman detail.
  Pratinjau admin langsung menampilkan halaman detail.
- Setiap pindah halaman (pathname berubah) tampilan mulai dari atas (`hooks/useScrollTopOnNavigate`,
  dipakai PublicLayout & AdminLayout).
- Kolom kanan halaman detail program (atas permintaan pemilik produk): kartu info berikon (Unit
  pengelola, Pendanaan, Durasi, Kanal usulan; Penyelenggara tidak ditampilkan), kartu Jadwal
  (Status saat ini berwarna status + Periode), lalu tombol "Unduh Panduan" (sekunder, garis
  navy) dan "Ajukan Proposal" (gold, CTA utama). Kartu bagian halaman detail memakai
  `shadow-panel` agar pemisah antarbagian jelas.
- Font utama: Google Sans (via Google Fonts, bobot 400/500/600/700). Menggantikan Poppins dari versi lama.

## Design token
- gold: #F5B800 (aksen, CTA utama, highlight) — teks di atas gold selalu navy, bukan putih
- navy-900: #0B1F3A, navy-800: #13294B, navy-700: #1E3A5F, navy-500: #3D5A85
- putih #FFFFFF; abu netral: #F4F5F7 (latar hover/pita), #E5E7EB (border), #D9D9D9, #6B7280 (teks sekunder)
- Status (semantik, dipakai hanya untuk status pendaftaran). Dua varian:
  - Solid (pita/latar penuh, teks putih): Dibuka #166534, Akan Dibuka #8A6A00, Ditutup #7F1D1D
  - Soft (chip kecil, teks = warna solid, tanpa titik): latar Dibuka #DCFCE7,
    Akan Dibuka #FEF9E7, Ditutup #FEE2E2 (token `status.*-soft`; komponen `StatusBadge variant="soft"`)
- Sel TKT (komponen `TktScale`, `TktCells`): dalam rentang navy-900 + angka putih; di luar rentang
  abu netral #F4F5F7 + angka navy-500, sama untuk semua kelompok (tanpa rona per kelompok).
  Bar mini di baris daftar: aktif navy-900, tidak aktif #E5E7EB.
- Radius konsisten: kartu & modal `rounded-2xl`, tombol & sel `rounded-lg`/`rounded-md`.
- Kontras teks minimal 4.5:1. Jangan pakai gold sebagai warna teks di atas putih
  (gold sebagai teks di atas navy-900 boleh).

## Prinsip desain (hindari "AI-slop")
- Setiap elemen harus melayani kebutuhan pengguna; jangan tambah badge/statistik/label
  supaya terlihat lengkap, dan jangan ulang informasi yang sama di beberapa tempat.
- Warna hanya untuk makna (status, rentang TKT, urgensi), bukan hiasan. Tanpa gradien,
  glow, glassmorphism, emoji, atau tumpukan shadow + border + chip. (Pengecualian: backdrop
  blur di belakang modal, sesuai mockup Frame 3; dan motif kuning pudar dari gambar `assets/logos/ditjen-motif.png` (versi transparan "Untitled design (9)"; juga sumber favicon)
  (`components/layout/DitjenMotif`, beberapa di tepi layar) di latar halaman publik atas
  permintaan pemilik produk.) Latar dasar putih polos #FFFFFF; halaman admin tanpa motif.
  Layout & header publik jangan diberi `bg-white` penuh agar motif terlihat.
- Tanpa ikon panah di tombol/baris yang bisa diklik. Tombol kembali selalu memakai
  `components/ui/BackLink` (ikon ‹ + teks "Kembali", abu `#6B7280`). Pengecualian atas
  permintaan pemilik produk: kartu Skema di halaman detail (tanpa aksen gold; chip
  TKT `tkt.range`, tombol bulat chevron biru lembut → navy saat terbuka) dengan daftar ruang
  lingkup bergaris pemisah: nomor "01" (navy-500), nama, dan panah → di kanan.
- Header admin memakai logo yang sama dengan halaman publik (`SiteLogos`), dengan menu admin
  sendiri: Program, Lihat situs, email akun, Keluar.
- Gaya admin mengikuti halaman publik: pil "Admin" navy (teks gold) di samping logo; kartu
  `adminCardClass` (`rounded-xl`, border tipis `navy-900/10`, `shadow-panel`); section form tanpa
  border, hanya `shadow-panel`; input border `navy-900/20`; kartu program = kategori
  kapital kecil + status, judul (rentang TKT tidak ditampilkan; hanya chip merah "TKT belum diisi" bila kosong), kaki
  putih (garis navy/10) berisi tanggal + Hapus/Edit; "Tambah program" tombol gold.
  Admin TANPA warna abu: latar putih, garis `navy-900/10`, teks sekunder `navy-500`, hover `navy-900/5`.
- Animasi sederhana atas permintaan pemilik produk (keyframes di `tailwind.config.ts`, fill `backwards`):
  `animate-rise` untuk masuk halaman (kunci `pathname`) dan butir daftar bertingkat (`lib/motion.ts`
  `stagger()`), `animate-fade`/`animate-pop` untuk backdrop & panel modal, `animate-drop` untuk menu
  seluler, kartu terangkat saat hover (`hover:-translate-y-*` + `shadow-lift`), tombol `active:scale`.
  Tempo: masuk ±750ms ease-out-expo dengan blur memudar, modal ±600ms sedikit memantul, jeda
  bertingkat ±120ms; centang tabel TKT `animate-check` muncul berurutan per baris & kolom.
  Bagian di bawah layar memakai muncul-saat-scroll lewat `hooks/useInView` (sekali saja; langsung
  tampil bila tak ada IntersectionObserver atau kurangi gerak), contoh `TktExplainer`.
  Semua dimatikan oleh `prefers-reduced-motion` (index.css). Jangan tambah animasi lain yang mencolok.
  Pilih list/tabel bila lebih jelas daripada grid kartu.
- Pakai ulang komponen di `components/ui` (Button, Modal, StatusBadge, Skeleton, EmptyState)
  sebelum membuat gaya baru.

## Aturan domain
- 4 kategori tetap: riset-hulu, riset-hilir, pengabdian, talenta-riset.
- TKT 1–9 dikelompokkan: Riset Fundamental (1–3), Riset Terapan (4–6), Pengembangan Produk (7–9).
- Setiap program wajib punya rentang TKT. Tidak ada konsep/tampilan "Lintas TKT" di mana pun.
  Data lama yang TKT-nya masih NULL disembunyikan dari halaman publik (query publik memfilter
  `tkt_start is not null`) dan ditandai "TKT belum diisi" di admin sampai dilengkapi.
- Status pendaftaran default DIHITUNG dari tanggal (zona Asia/Jakarta, `src/lib/status.ts`).
  Admin boleh memaksa status lewat kolom `status_override` ('open'/'soon'/'closed'; NULL =
  otomatis) di form, pilihan "Otomatis" tetap default. Bila status paksaan berbeda dari tanggal,
  label tanpa tanggal ("Ditutup", "Dibuka", "Akan Dibuka").
- Form admin tidak lagi mengelola Penyelenggara (`org`) dan Rincian pendanaan (`funding_detail`);
  kolomnya dibiarkan di DB dan tidak ditampilkan di publik.
- Slug program tidak diisi admin: dibuat otomatis dari judul saat program dibuat (`-2`, `-3`, …
  bila sudah dipakai) dan tidak berubah saat judul diedit, agar tautan lama tetap berlaku.
- Skema & ruang lingkup (opsional, kolom jsonb `programs.schemes`, `lib/schemes.ts`): program
  punya skema (nama, TKT opsional; tanpa deskripsi) berisi ruang lingkup (deskripsi, luaran,
  persyaratan). Halaman detail menampilkan bagian "Skema" (buka-tutup); tiap ruang lingkup punya
  halaman `/program/:slug/:scope` tanpa Tujuan & Timeline. Slug ruang lingkup dibuat dari nama
  saat disimpan (unik per program) dan tidak berubah setelahnya.
- Istilah status konsisten di seluruh UI: "Dibuka", "Akan Dibuka", "Ditutup".
- Tombol "Ajukan Proposal" membuka `apply_url` eksternal di tab baru; hanya aktif saat status Dibuka.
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
    programs/   OpenProgramsButton, OpenProgramsModal, ProgramSections,
                ProgramTimeline, ProgramSchemes, ApplyCard, ProgramInfoCard, api.ts
    tkt/        TktMap, TktHeader, TktTable, ProgramRow, TktCells, TktScale
    auth/       RequireAdmin
    admin/      ProgramCardList, ProgramForm, ListField, TimelineField, SchemesField, GuideUpload
  lib/        supabase.ts, status.ts, tkt.ts, date.ts, schemes.ts
  hooks/      useModalParam.ts, useScrollTopOnNavigate.ts
  pages/      HomePage, CategoryPage, ProgramDetailPage, ProgramScopePage, NotFound, admin/*
```
Jika perlu menyimpang dari struktur ini, jelaskan alasannya di rencana (Plan Mode) sebelum mengerjakan.