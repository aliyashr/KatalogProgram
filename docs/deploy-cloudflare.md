# Tutorial Deploy ke Cloudflare Pages

Panduan ini menjelaskan cara meng-online-kan website Katalog Program ke **Cloudflare Pages**
langkah demi langkah. Tidak perlu mengubah kode apa pun: project ini sudah siap deploy.

> **Gambaran singkat:** Cloudflare mengambil kode dari GitHub, menjalankan `npm run build`,
> lalu menayangkan isi folder `dist`. Setiap kali kamu `git push` ke `main`, website
> otomatis diperbarui.

---

## Yang perlu disiapkan

| Kebutuhan | Keterangan |
|---|---|
| Akun Cloudflare | Gratis, daftar di <https://dash.cloudflare.com/sign-up> |
| Akun GitHub | Repo `KatalogProgram` sudah ada di GitHub |
| Project Supabase | Sudah jalan (lihat [supabase-setup.md](supabase-setup.md)) |
| Nilai env Supabase | `VITE_SUPABASE_URL` dan `VITE_SUPABASE_ANON_KEY` (sama dengan isi file `.env` lokal) |

> ⚠️ Pakai **anon key** saja. **Jangan pernah** memasukkan `service_role` key ke Cloudflare.

---

## Langkah 1 — Pastikan kode terbaru sudah di GitHub

Di terminal folder project:

```bash
git status        # pastikan tidak ada perubahan yang belum di-commit
git push origin main
```

Opsional tapi disarankan, cek dulu bahwa build berhasil di komputer sendiri:

```bash
npm run build
```

Kalau perintah di atas sukses (muncul folder `dist`), build di Cloudflare juga akan sukses.

---

## Langkah 2 — Buat project Pages di Cloudflare

1. Login ke <https://dash.cloudflare.com>.
2. Di menu kiri, buka **Workers & Pages** (kadang di bawah **Compute**).
3. Klik tombol **Create** (atau **Create application**).
4. Pilih tab **Pages**, lalu **Connect to Git** / **Import an existing Git repository**.
   > Jika yang muncul halaman *Workers*, cari tautan kecil
   > "Looking to deploy Pages? **Get started**".
5. Klik **Connect GitHub**, izinkan Cloudflare mengakses akun GitHub kamu,
   lalu pilih repo **KatalogProgram**.
6. Klik **Begin setup**.

---

## Langkah 3 — Isi pengaturan build

Isi formulir seperti ini:

| Kolom | Isi |
|---|---|
| **Project name** | misal `katalog-program` (ini jadi alamat `katalog-program.pages.dev`) |
| **Production branch** | `main` |
| **Framework preset** | `Vite` (atau `None`, hasilnya sama) |
| **Build command** | `npm run build` |
| **Build output directory** | `dist` |
| **Root directory** | biarkan kosong |

---

## Langkah 4 — Isi Environment Variables (penting!)

Masih di halaman yang sama, buka bagian **Environment variables (advanced)**, lalu
tambahkan 3 variabel berikut:

| Variable name | Value |
|---|---|
| `VITE_SUPABASE_URL` | `https://<PROJECT_REF>.supabase.co` |
| `VITE_SUPABASE_ANON_KEY` | anon public key dari Supabase |
| `NODE_VERSION` | `22` |

Ambil dua nilai pertama dari **Supabase → Project Settings → API**
(atau salin dari file `.env` lokal).

> **Kenapa penting?** Variabel `VITE_*` "ditanam" ke website **saat build**.
> Kalau lupa diisi, website tetap tampil tapi data tidak muncul / error koneksi.
> Kalau nanti nilainya diganti, kamu **harus deploy ulang** (lihat Langkah 7).

---

## Langkah 5 — Deploy

1. Klik **Save and Deploy**.
2. Tunggu ±1–3 menit sampai log build selesai dan muncul tulisan **Success**.
3. Klik alamat `https://katalog-program.pages.dev` untuk membuka website.

---

## Langkah 6 — Cek hasilnya

Coba hal-hal berikut di website yang sudah online:

- [ ] Beranda tampil dan daftar kategori muncul (artinya koneksi Supabase OK).
- [ ] Buka halaman kategori, lalu **refresh (F5)** — halaman tidak boleh 404.
- [ ] Buka halaman detail program, refresh lagi — tetap tampil.
- [ ] Buka `/admin`, login dengan akun admin, coba edit satu program.

Refresh di halaman selain beranda bisa jalan karena file `public/_redirects`
(berisi `/* /index.html 200`) ikut tersalin ke `dist`, dan Cloudflare Pages memang
otomatis melayani `index.html` untuk aplikasi satu halaman (SPA).

---

## Langkah 7 — Update website selanjutnya

**Otomatis:** cukup `git push origin main`. Cloudflare akan build & deploy ulang sendiri.

**Manual** (misal setelah mengganti environment variable):
**Workers & Pages → katalog-program → Deployments → ⋯ pada deploy terakhir → Retry deployment**.

> Bonus: setiap branch lain atau pull request otomatis dapat **preview URL** sendiri
> (`https://<nama-branch>.katalog-program.pages.dev`), cocok untuk mengecek sebelum merge.
> Agar preview juga terhubung ke Supabase, isi environment variable yang sama untuk
> lingkungan **Preview** di **Settings → Environment variables**.

---

## Langkah 8 (opsional) — Pakai domain sendiri

1. Buka project → tab **Custom domains** → **Set up a custom domain**.
2. Masukkan domain, misal `katalog.risbang.example.go.id`.
3. Ikuti instruksi DNS:
   - Jika domain dikelola di Cloudflare: record dibuat otomatis.
   - Jika di penyedia lain: tambahkan record **CNAME** yang mengarah ke
     `katalog-program.pages.dev` di pengelola DNS domain tersebut.
4. Tunggu status **Active** (bisa beberapa menit sampai beberapa jam). HTTPS otomatis aktif.

Setelah domain aktif, perbarui juga **Supabase → Authentication → URL Configuration →
Site URL** ke alamat baru agar pengaturan auth konsisten.

---

## Masalah yang sering terjadi

| Gejala | Penyebab & solusi |
|---|---|
| Build gagal, error `VITE_SUPABASE_URL` / data tidak muncul | Environment variable belum diisi atau salah ketik. Perbaiki di **Settings → Environment variables**, lalu **Retry deployment**. |
| Build gagal karena versi Node | Pastikan `NODE_VERSION` = `22`. |
| Build gagal di tahap `tsc` (error TypeScript) | Jalankan `npm run build` di komputer sendiri, perbaiki error-nya, commit, push lagi. |
| Refresh halaman → 404 | Pastikan `public/_redirects` ada di repo dan output directory = `dist`. |
| Log build menampilkan peringatan *"Infinite loop detected … rule ignored"* untuk `_redirects` | Aman diabaikan. Cloudflare Pages sudah otomatis menangani SPA, jadi navigasi tetap berjalan. |
| Login admin gagal di website online padahal lokal bisa | Cek bahwa URL & anon key di Cloudflare sama dengan `.env` lokal (project Supabase yang sama). |
| Perubahan kode tidak muncul | Cek tab **Deployments**: apakah build terakhir sukses? Lalu hard refresh browser (Ctrl+Shift+R). |

---

## Alternatif: deploy lewat terminal (tanpa hubungkan GitHub)

Kalau ingin upload langsung dari komputer:

```bash
npm run build                                   # env diambil dari file .env lokal
npx wrangler login                              # login Cloudflare via browser (sekali saja)
npx wrangler pages deploy dist --project-name=katalog-program
```

Catatan: dengan cara ini **tidak ada** deploy otomatis saat `git push`; setiap update
harus menjalankan ulang ketiga perintah di atas. Untuk pemakaian rutin, cara GitHub
(Langkah 2–5) lebih praktis.

---

## Catatan tentang Netlify

Repo ini juga punya `netlify.toml` dari rencana deploy sebelumnya. File itu **tidak
dibaca** Cloudflare dan tidak mengganggu, jadi boleh dibiarkan.
