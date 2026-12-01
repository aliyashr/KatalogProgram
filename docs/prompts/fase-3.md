Baca CLAUDE.md. Saya sudah menjalankan migrasi dan menaruh tipe di `src/types/database.ts`.
Env: VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY (buat `.env.example`, pastikan `.env` di .gitignore).

Tugas:
1. `src/lib/supabase.ts` — client tunggal.
2. `src/lib/status.ts`:
   `getProgramStatus(p, today = todayInJakarta()) → 'open' | 'soon' | 'closed'`
   Aturan: is_always_open → open; open_date null & !always_open → soon (tanggal belum diumumkan);
   today < open_date → soon; close_date ada & today > close_date → closed; selain itu open.
   `getStatusLabel(p)` → contoh: "Dibuka s.d. 31 Desember 2026", "Dibuka sepanjang tahun",
   "Akan dibuka 6 Januari 2027", "Akan dibuka", "Ditutup".
   Format tanggal pakai Intl 'id-ID'.
3. `src/lib/tkt.ts`: TKT_GROUPS, `isInRange(n, p)`, `getTktLabel(p)` ("TKT 3–6" / "Lintas TKT"),
   `getStageLabel(p)` ("Riset Fundamental → Riset Terapan").
4. Hooks (react-query) di `src/features/programs/api.ts`:
   useCategories(), useCategory(slug), useProgramsByCategory(slug), useProgram(slug),
   useOpenPrograms() → dikelompokkan per kategori, hanya status open, urut close_date terdekat.
   Catatan: status dihitung di client, jadi query ambil program published lalu filter di client.
5. Unit test Vitest untuk status.ts dan tkt.ts, termasuk batas tanggal (hari H buka & hari H tutup
   dihitung Dibuka), program tanpa tanggal, dan program tanpa TKT.

Kriteria selesai: test lulus, jalankan dan tampilkan output test-nya.