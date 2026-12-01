Baca CLAUDE.md, lalu pelajari `legacy/index.html` dan isi folder `legacy/` (aset, ikon, logo),
serta semua gambar di `docs/mockups/`.

Tugas:
1. Inisialisasi Vite + React + TS di root repo (jangan sentuh `legacy/`).
2. Pasang Tailwind dengan token dari CLAUDE.md, font Poppins, dan base style.
3. Salin aset yang dipakai mockup (logo Kemdiktisaintek, Diktisaintek Berdampak, Ditjen Risbang,
   ikon) dari `legacy/` ke `src/assets/` atau `public/`. Laporkan aset yang dibutuhkan mockup
   tapi TIDAK ada di `legacy/`.
4. Buat komponen layout:
   - `components/layout/SiteHeader.tsx` — logo kiri, nav kanan: Peta Sebaran Riset,
     Permasalahan, Rumusan Masalah, Program (aktif, bold). Mobile: burger + drawer.
   - `components/layout/SiteFooter.tsx` — gradien navy, logo Ditjen Risbang, kontak, alamat (sesuai mockup).
   - `components/layout/PublicLayout.tsx` — header + <Outlet/> + footer.
5. Setup React Router dengan route kosong (placeholder):
   `/`, `/kategori/:slug`, `/program/:slug`, `/admin/login`, `/admin/*`, dan halaman 404.
6. Tambahkan `public/_redirects` berisi `/* /index.html 200`.
7. Setup ESLint, Prettier, Vitest.

Kriteria selesai: `npm run build` lulus; header & footer tampil mirip mockup di desktop dan
tidak overflow di lebar 375px. Jangan membuat halaman konten dulu.