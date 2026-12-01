Baca CLAUDE.md. Audit seluruh aplikasi:
1. Responsif di 375, 768, 1280, 1440 px. Tidak ada horizontal scroll kecuali area peta TKT yang disengaja.
2. Aksesibilitas: urutan tab, focus ring terlihat (gold di atas navy, navy di atas putih),
   kontras status & tombol ≥ 4.5:1, label aria di tombol ikon, `prefers-reduced-motion`.
3. Meta & SEO dasar: title per halaman, meta description, favicon dari aset lama.
4. Performa: lazy-load route admin, gambar logo ukuran tepat.
5. Deploy Netlify: build command `npm run build`, publish `dist`, env var Supabase,
   `_redirects` untuk SPA. Tulis `README.md` (setup lokal, env, Supabase, deploy, cara menambah admin).

Laporkan temuan dalam daftar: masalah → perbaikan yang dilakukan → yang belum.