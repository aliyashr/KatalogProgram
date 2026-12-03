# Deploy ke server sendiri

Aplikasi berupa **satu proses Node.js** yang menyajikan tiga hal sekaligus: situs (React, hasil
build di `dist/`), API (`/api/*`), dan file Panduan PDF unggahan admin (`/uploads/*`). Datanya
disimpan di **PostgreSQL** dan diakses lewat Prisma. Tidak ada layanan pihak ketiga yang wajib.

```
Pengunjung ──HTTPS──▶ Nginx/Apache (reverse proxy, TLS) ──HTTP──▶ Node :3000 ──▶ PostgreSQL
                                                                    └──▶ folder uploads/
```

Ada dua cara memasang: **A. Docker Compose** (disarankan) atau **B. tanpa Docker**.

## Kebutuhan

| | Docker Compose | Tanpa Docker |
| --- | --- | --- |
| Perangkat lunak | Docker Engine + Compose v2 | Node.js 22 LTS (minimal 20.19), PostgreSQL 14+ |
| RAM | ± 1 GB | ± 1 GB |
| Disk | ± 2 GB + data & PDF | sama |
| Jaringan keluar | Hanya saat build (unduh paket npm) | sama |

Situs **wajib** diakses lewat HTTPS di produksi. Cookie sesi admin bertanda `Secure`, jadi login
admin tidak berfungsi lewat HTTP biasa.

## Environment variable

Buat file `.env` di folder aplikasi dengan isi berikut, lalu ganti nilainya. File `.env` jangan
di-commit atau dibagikan.

```ini
# Tanpa Docker: postgresql://USER:PASSWORD@HOST:5432/NAMA_DB (Docker: abaikan, pakai POSTGRES_PASSWORD)
DATABASE_URL=postgresql://katalog:ganti-password@localhost:5432/katalog
# Docker: password Postgres di container, huruf dan angka saja
POSTGRES_PASSWORD=ganti-dengan-password-acak
APP_ORIGIN=https://katalog.example.go.id
NODE_ENV=production
PORT=3000
UPLOAD_DIR=./uploads
TRUST_PROXY=1
```

Penjelasan tiap variabel:

| Nama | Wajib | Isi |
| --- | --- | --- |
| `DATABASE_URL` | ya (B) | `postgresql://USER:PASSWORD@HOST:5432/NAMA_DB` |
| `POSTGRES_PASSWORD` | ya (A) | Password Postgres di container. Pakai huruf dan angka saja. |
| `APP_ORIGIN` | ya | Alamat publik situs tanpa `/` di akhir, mis. `https://katalog.example.go.id`. Dipakai untuk proteksi CSRF: permintaan dari origin lain ditolak. |
| `NODE_ENV` | ya | `production` |
| `PORT` | tidak | Port HTTP Node. Default `3000`. |
| `UPLOAD_DIR` | tidak | Folder PDF Panduan. Default `./uploads`. |
| `TRUST_PROXY` | ya bila di belakang proxy | `1` agar IP klien dan https terbaca benar. IP klien dipakai untuk pembatasan percobaan login. |

## A. Docker Compose

```bash
# buat .env (lihat Environment variable), isi POSTGRES_PASSWORD dan APP_ORIGIN
docker compose up -d --build      # build image, jalankan Postgres + aplikasi
docker compose logs -f app        # harus muncul "Server berjalan di http://localhost:3000"
```

Setiap kali container aplikasi start, migrasi database yang belum jalan diterapkan otomatis
(`prisma migrate deploy`). Aplikasi hanya mendengarkan di `127.0.0.1:3000`; pasang reverse proxy
di depannya (lihat bagian [Reverse proxy](#reverse-proxy)).

Data tersimpan di dua volume Docker: `db-data` (database) dan `uploads` (PDF).

Isi awal dan akun admin:

```bash
docker compose exec app node dist-server/prisma/seed.js                              # 4 kategori
docker compose exec app node dist-server/server/cli/create-admin.js admin@instansi.go.id
```

Memperbarui ke versi baru:

```bash
git pull
docker compose up -d --build
```

## B. Tanpa Docker

1. Buat database dan user Postgres:

   ```sql
   CREATE USER katalog WITH PASSWORD 'ganti-password';
   CREATE DATABASE katalog OWNER katalog;
   ```

2. Di folder aplikasi:

   ```bash
   # buat .env (lihat Environment variable), isi DATABASE_URL, APP_ORIGIN, dst.
   npm ci
   npm run build            # build situs (dist/) dan server (dist-server/)
   npm run db:migrate       # buat/terapkan tabel
   node dist-server/prisma/seed.js
   npm run admin:create -- admin@instansi.go.id
   npm start                # node dist-server/server/index.js
   ```

3. Jalankan sebagai service agar hidup lagi setelah reboot. Contoh systemd
   (`/etc/systemd/system/katalog.service`):

   ```ini
   [Unit]
   Description=Katalog Program Risbang
   After=network.target postgresql.service

   [Service]
   Type=simple
   User=katalog
   WorkingDirectory=/opt/katalog
   EnvironmentFile=/opt/katalog/.env
   ExecStart=/usr/bin/node dist-server/server/index.js
   Restart=on-failure

   [Install]
   WantedBy=multi-user.target
   ```

   ```bash
   sudo systemctl enable --now katalog
   ```

   Di Windows Server, pakai NSSM atau PM2 untuk menjalankan `node dist-server/server/index.js`
   sebagai service.

Memperbarui ke versi baru:

```bash
git pull && npm ci && npm run build && npm run db:migrate && sudo systemctl restart katalog
```

## Reverse proxy

Contoh Nginx. Sesuaikan nama domain dan path sertifikat.

```nginx
server {
    listen 443 ssl http2;
    server_name katalog.example.go.id;

    ssl_certificate     /etc/ssl/katalog/fullchain.pem;
    ssl_certificate_key /etc/ssl/katalog/privkey.pem;

    # Panduan PDF maksimal 10 MB.
    client_max_body_size 12m;

    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_set_header Host $host;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}

server {
    listen 80;
    server_name katalog.example.go.id;
    return 301 https://$host$request_uri;
}
```

Jangan menghapus header `Host` dan `Origin` di proxy. Server memakainya untuk proteksi CSRF.

## Akun admin

Tidak ada pendaftaran publik. Akun dibuat dan dihapus lewat CLI di server. Kata sandi diketik di
prompt, minimal 12 karakter.

| Tindakan | Perintah (Docker: awali dengan `docker compose exec app`) |
| --- | --- |
| Buat admin, atau ganti kata sandi | `node dist-server/server/cli/create-admin.js email@instansi.go.id` |
| Hapus admin (sesinya langsung berakhir) | `node dist-server/server/cli/create-admin.js --delete email@instansi.go.id` |

Mengganti kata sandi otomatis mengeluarkan semua sesi lama akun tersebut. Sesi login berlaku
7 hari. Setelah 5 kali salah kata sandi, login diblokir 15 menit.

Login admin ada di `/admin/login`.

## Memindahkan data dari Supabase (sekali saja)

Skrip ini **hanya membaca** dari Supabase. Ia menyalin semua kategori dan program dengan id dan
slug yang sama, jadi tautan lama tetap berlaku. PDF Panduan di Supabase Storage diunduh ke
`UPLOAD_DIR`. Aman dijalankan ulang.

1. Ambil connection string Supabase: **Project Settings → Database → Connection string → URI**.
   Pilih mode *Session pooler* bila server tidak punya IPv6.
2. Tambahkan di `.env` (hapus lagi setelah selesai):
   `SUPABASE_DB_URL=postgresql://postgres.xxxx:PASSWORD@aws-0-....pooler.supabase.com:5432/postgres`
3. Jalankan:

   ```bash
   npm run import:supabase -- --dry-run   # cek jumlah data tanpa menulis apa pun
   npm run import:supabase                # salin data + unduh PDF
   ```

   Dengan Docker: `docker compose exec -e SUPABASE_DB_URL='...' app node dist-server/server/cli/import-from-supabase.js`

Bila password mengandung karakter seperti `# ? @ / :`, tulis dalam bentuk ter-encode (`#` → `%23`,
`?` → `%3F`, `@` → `%40`, `/` → `%2F`, `:` → `%3A`). Tanpa itu muncul error `ENOTFOUND postgres.xxxx`.
Di PowerShell, `--` sebelum `--dry-run` dibuang, jadi jalankan langsung:
`node dist-server/server/cli/import-from-supabase.js --dry-run`.

Bila koneksi gagal dengan error sertifikat, tambahkan `?sslmode=no-verify` di akhir
`SUPABASE_DB_URL`. Akun admin tidak ikut dipindah; buat ulang dengan CLI di atas.

## Backup

Dua hal yang harus di-backup rutin: **database** dan **folder uploads**.

```bash
# Docker
docker compose exec -T db pg_dump -U katalog -Fc katalog > backup-$(date +%F).dump
docker run --rm -v katalogprogram_uploads:/data -v "$PWD":/backup alpine \
  tar czf /backup/uploads-$(date +%F).tar.gz -C /data .

# Tanpa Docker
pg_dump -Fc "$DATABASE_URL" > backup-$(date +%F).dump
tar czf uploads-$(date +%F).tar.gz -C /opt/katalog/uploads .
```

Nama volume Docker diawali nama folder proyek. Cek dengan `docker volume ls`.

Untuk memulihkan: `pg_restore --clean -d "$DATABASE_URL" backup.dump`, lalu ekstrak arsip
uploads ke `UPLOAD_DIR`.

## Pemeriksaan cepat setelah deploy

- `https://<domain>/` tampil, dan `https://<domain>/api/categories` mengembalikan 4 kategori.
- Halaman program yang dibuka langsung (mis. `/program/<slug>`) dan di-refresh tidak 404.
- Login di `/admin/login` berhasil. Coba ubah satu program, unggah PDF, lalu klik
  "Unduh Panduan" di halaman publik.
