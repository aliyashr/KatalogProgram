Baca CLAUDE.md, lihat `docs/mockups/02-pemetaan.png`, `03-pemetaan-blur.png`, `04-popup-program.png`.
Ingat: warna mockup low-fi — ikuti layout-nya, warna ikuti design token & prinsip desain di CLAUDE.md.

Komponen:
- `pages/CategoryPage.tsx` — "← kembali", judul kategori, subjudul, lalu peta TKT.
- `features/tkt/TktMap.tsx` — grid: kolom kiri daftar program, kanan 9 kolom TKT.
- `features/tkt/TktHeader.tsx` — judul "Pemetaan Eligibilitas Tingkat Kesiapterapan Teknologi (TKT)",
  label kelompok (Riset Fundamental / Riset Terapan / Pengembangan Produk) yang benar-benar
  sejajar di atas kolom 1–3, 4–6, 7–9, lalu angka 1–9.
- `features/tkt/ProgramRow.tsx` — kartu nama program (tanpa ikon panah), pita status di bawahnya
  (warna status solid dari token, teks "Dibuka s.d. …", "Akan dibuka …", "Ditutup").
  Seluruh baris (kartu + sel TKT) bisa diklik dan berupa satu <button>.
- `features/tkt/TktCells.tsx` — 9 pill; aktif navy-900 jika dalam rentang, rona kelompok TKT
  (token `tkt.*`, sama seperti `TktScale`) jika tidak.
  Program tanpa TKT: tampilkan satu bar putus-putus "Lintas TKT" selebar 9 kolom.
- `features/programs/ProgramModal.tsx` dan `features/tkt/TktScale.tsx` SUDAH ADA (dibuat di Fase 4)
  dan sudah dipakai popup daftar di beranda. Pakai ulang; cukup pastikan isinya sesuai Group 21
  (nama, summary, label TKT + tahapan, skala 9 sel, Tujuan, tombol "Tutup" & "Detail" navy →
  `/program/:slug`, chip status soft di bawah judul). Jangan menulis ulang dari nol.
  Buka dari halaman kategori lewat `useModalParam().open('program', slug)` — modal dirender di
  `PublicLayout`, tanpa "← Kembali ke daftar" (itu hanya bila dibuka dari `?daftar=dibuka`).

Responsif: di < 768px, kolom TKT di-scroll horizontal dengan kolom nama program sticky,
ATAU baris berubah menjadi kartu dengan TktScale mini di bawah nama — pilih satu, jelaskan alasannya.

Kriteria selesai: angka TKT di header dan pill sejajar presisi di semua lebar; klik program →
popup dengan latar blur; Detail menuju halaman detail; Back browser menutup popup.