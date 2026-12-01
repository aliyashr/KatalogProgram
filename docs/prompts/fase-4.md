Baca CLAUDE.md, lihat `docs/mockups/01-beranda.png` dan `05-popup-pendaftaran-dibuka.png`.

Komponen:
- `pages/HomePage.tsx`
- `features/categories/CategoryCard.tsx` — 4 kartu sesuai mockup (nama kategori di tengah).
  Tambahan yang diperbolehkan (tidak mengubah layout): deskripsi singkat & jumlah program
  di dalam kartu, hover/focus state navy + aksen gold. Klik → `/kategori/:slug`.
- `features/programs/OpenProgramsButton.tsx` — tombol hijau "Pendaftaran sedang dibuka" + ikon panah
  (ganti teks mockup "Aplikasi sedang dibuka" karena "aplikasi" ambigu — tampilkan jumlah program).
- `features/programs/OpenProgramsModal.tsx` — Case 2:
  judul "Pendaftaran sedang dibuka"; konten dikelompokkan per kategori (heading kategori),
  tiap baris: nama program | label TKT | "Ditutup 15 Des 2026"/"Sepanjang tahun".
  Klik baris → buka ProgramModal (Fase 5) dengan opsi "← Kembali ke daftar" di ProgramModal.
  Empty state jika tidak ada program terbuka.
- `components/ui/Modal.tsx` — modal generik reusable: backdrop navy transparan + `backdrop-blur`
  (efek Frame 3), focus trap, Esc, klik backdrop menutup, scroll lock body, aria lengkap.

State modal disimpan di URL query (`?daftar=dibuka`, `?program=<slug>`) agar tombol Back browser
menutup modal dan link bisa dibagikan. Buat hook `useModalParam()`.

Kriteria selesai: alur beranda → modal daftar → modal program berjalan dengan data seed;
loading skeleton & error state ada; responsif 375px.