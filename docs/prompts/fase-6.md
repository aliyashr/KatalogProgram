Baca CLAUDE.md, lihat `docs/mockups/06-detail-program.png`. Pertahankan layout: kartu atas
(judul, label TKT, skala 9 sel besar dengan label kelompok), kartu bawah dua kolom
(kiri: konten; kanan: kartu aksi navy + kartu info).

Komponen:
- `pages/ProgramDetailPage.tsx`
- `features/tkt/TktScale.tsx` (size lg) — label kelompok sejajar dengan kolomnya. Rentang aktif harus
  persis sama dengan tkt_start..tkt_end (mockup menulis "TKT 3–6" tapi hanya menyorot 3–5 — ikuti data).
- `features/programs/ProgramSections.tsx` — Tentang Program, Tujuan, Persyaratan & Keluaran
  (dua kolom, stack di mobile), sembunyikan section yang kosong.
- `features/programs/ProgramTimeline.tsx` — dari kolom `timeline`; titik terisi untuk tanggal yang
  sudah lewat, titik kosong untuk yang akan datang.
- `features/programs/ApplyCard.tsx` — "Periode Pendaftaran" + rentang tanggal; perilaku tombol:
  Dibuka → "+ Buat Pengajuan" (gold, teks navy) sebagai <a target="_blank" rel="noopener noreferrer">;
  Akan Dibuka → tombol nonaktif "Pendaftaran dibuka <tanggal>"/"Jadwal segera diumumkan";
  Ditutup → tombol nonaktif "Pendaftaran ditutup".
  "Unduh Panduan" (outline putih) hanya tampil jika guide_url ada.
- `features/programs/ProgramInfoCard.tsx` — Penyelenggara, Unit Pengelola, Sumber Pendanaan,
  Durasi, Kanal Pengajuan (sembunyikan baris kosong).
- Breadcrumb/“← kembali” ke kategori asal. 404 bila slug tidak ada atau tidak published.

Kriteria selesai: ketiga status menghasilkan tombol yang benar (buktikan dengan test komponen
ApplyCard); layout desktop sama dengan mockup; mobile satu kolom.