Baca CLAUDE.md. Hanya satu role: admin.

Tugas:
1. `pages/admin/LoginPage.tsx` — email + password (supabase.auth.signInWithPassword). Tanpa sign-up.
2. `features/auth/RequireAdmin.tsx` — cek session DAN keanggotaan tabel `admins`; jika bukan admin,
   logout dan tampilkan pesan. Jangan hanya mengandalkan proteksi di frontend — RLS tetap penjaga utama.
3. `pages/admin/ProgramListPage.tsx` — tabel: judul, kategori, TKT, status terhitung, published,
   diperbarui; filter kategori & pencarian; aksi Edit, Duplikat, Hapus (konfirmasi).
4. `pages/admin/ProgramFormPage.tsx` (create & edit) dengan react-hook-form + zod:
   - slug otomatis dari judul (bisa diedit, unik).
   - TKT: toggle "Lintas TKT" atau dua select 1–9 dengan validasi start ≤ end; preview `TktScale`.
   - Tanggal: open/close atau checkbox "Dibuka sepanjang tahun"; preview status hasil hitungan.
   - Field list (tujuan, persyaratan, keluaran): input dinamis tambah/hapus/urutkan.
   - Timeline: baris dinamis {label, tanggal}.
   - Upload panduan PDF ke bucket `guides` → isi guide_url.
   - Validasi URL apply_url.
   - Toggle published; tombol "Pratinjau" membuka ProgramModal & ProgramDetailPage dengan data form.
5. Invalidasi cache react-query setelah simpan.

Kriteria selesai: admin bisa create/edit/hapus; user login non-admin ditolak oleh RLS (tunjukkan
error yang ditangani dengan rapi); form tidak bisa disimpan dengan TKT/tanggal tidak valid.