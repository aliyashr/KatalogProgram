Baca CLAUDE.md, lihat `docs/mockups/02-pemetaan-tkt.png`, `03-pemetaan-blur.png`, `04-popup-program.png`.

Komponen:
- `pages/CategoryPage.tsx` — "← kembali", judul kategori, subjudul, lalu peta TKT.
- `features/tkt/TktMap.tsx` — grid: kolom kiri daftar program, kanan 9 kolom TKT.
- `features/tkt/TktHeader.tsx` — judul "Pemetaan Eligibilitas Tingkat Kesiapterapan Teknologi (TKT)",
  label kelompok (Riset Fundamental / Riset Terapan / Pengembangan Produk) yang benar-benar
  sejajar di atas kolom 1–3, 4–6, 7–9, lalu angka 1–9.
- `features/tkt/ProgramRow.tsx` — kartu nama program + ikon panah, pita status di bawahnya
  (warna status dari token, teks "Dibuka s.d. …", "Akan dibuka …", "Ditutup").
  Seluruh baris (kartu + sel TKT) bisa diklik dan berupa satu <button>.
- `features/tkt/TktCells.tsx` — 9 pill; aktif navy jika dalam rentang, abu #D9D9D9 jika tidak.
  Program tanpa TKT: tampilkan satu bar putus-putus "Lintas TKT" selebar 9 kolom.
- `features/programs/ProgramModal.tsx` — isi sesuai Group 21: nama program, deskripsi (summary),
  label TKT + label tahapan di kanan, skala 9 sel (komponen `TktScale` reusable, size sm),
  Tujuan (bullet), tombol "Tutup" dan "Detail" (navy) → `/program/:slug`.
  Tambahan diperbolehkan: chip status kecil di bawah judul.

Responsif: di < 768px, kolom TKT di-scroll horizontal dengan kolom nama program sticky,
ATAU baris berubah menjadi kartu dengan TktScale mini di bawah nama — pilih satu, jelaskan alasannya.

Kriteria selesai: angka TKT di header dan pill sejajar presisi di semua lebar; klik program →
popup dengan latar blur; Detail menuju halaman detail; Back browser menutup popup.