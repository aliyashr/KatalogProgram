-- =============================================================================
-- seed.sql — Data awal Katalog Program
--
-- Dijalankan sebagai role postgres/service (melewati RLS).
-- Aman dijalankan ulang: kategori & program di-upsert berdasarkan id/slug.
-- =============================================================================

-- -----------------------------------------------------------------------------
-- 1. Kategori (4 kategori tetap)
-- -----------------------------------------------------------------------------
insert into public.categories (id, slug, name, description, sort_order) values
  (1, 'riset-hulu',    'Riset Hulu',
      'Program yang berfokus pada riset fundamental dan pengembangan pengetahuan dasar.', 1),
  (2, 'riset-hilir',   'Riset Hilir',
      'Program yang berfokus pada riset terapan, pengembangan prototipe, hilirisasi, dan pemanfaatan hasil riset.', 2),
  (3, 'pengabdian',    'Pengabdian kepada Masyarakat',
      'Program yang berfokus pada penerapan hasil riset dan kontribusi kepada masyarakat.', 3),
  (4, 'talenta-riset', 'Talenta Riset',
      'Program yang berfokus pada pengembangan kapasitas, kompetensi, dan ekosistem talenta riset.', 4)
on conflict (id) do update set
  slug        = excluded.slug,
  name        = excluded.name,
  description = excluded.description,
  sort_order  = excluded.sort_order;

-- -----------------------------------------------------------------------------
-- 2. Program migrasi dari legacy/index.html (5 program)
--    Pemetaan kategori lama → baru:
--      fundamental → riset-hulu (1), hilirisasi → riset-hilir (2),
--      pengabdian  → pengabdian (3), talenta    → talenta-riset (4)
--    Unit lama (dppm, dbtpp, pemanfaatan, pendanaan) disimpan dengan label tampilan legacy.
--    summary = kalimat pertama `about` (legacy tidak punya deskripsi singkat).
-- -----------------------------------------------------------------------------
insert into public.programs (
  slug, category_id, title, summary, about, goals, requirements, outputs,
  org, unit, funding_source, funding_detail, duration, channel,
  tkt_start, tkt_end, open_date, close_date, is_always_open,
  apply_url, guide_url, is_published, sort_order
) values
  (
    'bima-penelitian-2026', 1, 'BIMA Penelitian Tahun 2026',
    'Skema pendanaan penelitian bagi dosen dan peneliti di perguruan tinggi untuk menghasilkan luaran ilmiah berkualitas dan berdampak.',
    'Program BIMA Penelitian Tahun 2026 merupakan skema pendanaan penelitian bagi dosen dan peneliti di perguruan tinggi untuk menghasilkan luaran ilmiah berkualitas dan berdampak.',
    array['Meningkatkan kuantitas dan kualitas penelitian dosen',
          'Mendorong publikasi ilmiah bereputasi',
          'Membangun kapasitas riset di perguruan tinggi'],
    array['Dosen tetap perguruan tinggi',
          'Memiliki NIDN/NIDK',
          'Proposal sesuai panduan'],
    array['Publikasi ilmiah (jurnal, prosiding)',
          'HKI / paten (jika relevan)',
          'Laporan penelitian lengkap'],
    'risbang', 'DPPM', 'APBN', 'APBN – skema BIMA Penelitian',
    'Sesuai kontrak (umumnya 1 tahun)', 'BIMA',
    null, null,  -- TODO: verifikasi TKT
    null, null,  -- TODO: verifikasi tanggal (legacy: "Dibuka 11 November 2026")
    false,
    'https://bima.kemdiktisaintek.go.id/', null, true, 10
  ),
  (
    'bima-pengabdian-2026', 3, 'BIMA Pengabdian Tahun 2026',
    'Mendukung kegiatan pengabdian kepada masyarakat yang berbasis riset dan berdampak langsung bagi komunitas.',
    'Program BIMA Pengabdian Tahun 2026 mendukung kegiatan pengabdian kepada masyarakat yang berbasis riset dan berdampak langsung bagi komunitas.',
    array['Meningkatkan peran perguruan tinggi dalam pemberdayaan masyarakat',
          'Menerapkan hasil riset ke masyarakat',
          'Membangun kemitraan dengan pemerintah daerah dan komunitas'],
    array['Dosen tetap perguruan tinggi',
          'Tim pengabdian minimal 2 orang',
          'Mitra masyarakat teridentifikasi'],
    array['Laporan kegiatan pengabdian',
          'Produk/model pemberdayaan',
          'Publikasi ilmiah pengabdian'],
    'risbang', 'DPPM', 'APBN', 'APBN – skema BIMA Pengabdian',
    'Sesuai kontrak (umumnya 1 tahun)', 'BIMA',
    null, null,  -- TODO: verifikasi TKT
    null, null,  -- TODO: verifikasi tanggal (legacy: "Dibuka 11 November 2026")
    false,
    'https://bima.kemdiktisaintek.go.id/', null, true, 10
  ),
  (
    'academic-leader', 4, 'Academic Leader',
    'Skema bina talenta untuk menumbuhkan pemimpin kelompok riset di perguruan tinggi.',
    'Program Academic Leader adalah skema bina talenta untuk menumbuhkan pemimpin kelompok riset di perguruan tinggi. Penerima didorong membangun lab/grup yang produktif, membimbing periset muda, dan menghubungkan agenda kampus dengan kebutuhan nasional. Bagian dari Research University Grants Ditjen Risbang.',
    array['Menyiapkan pemimpin riset yang mampu mengelola kelompok secara berkelanjutan.',
          'Meningkatkan mutu pembimbingan dan regenerasi talenta.',
          'Memperkuat jejaring nasional dan internasional kelompok riset.'],
    array['Dosen/peneliti dengan rekam jejak kepemimpinan riset',
          'Dukungan institusi pengusul',
          'Rencana kelompok yang terukur selama masa kontrak'],
    array['Peta pengembangan kelompok riset',
          'Luaran bersama (publikasi, KI, prototipe) sesuai kontrak',
          'Kaderisasi periset muda di bawah academic leader'],
    'risbang', 'DBTPP', 'LPDP', 'Research University Grants – skema Academic Leader (LPDP)',
    'Multi-tahun sesuai kontrak', 'BIMA',
    null, null,  -- TODO: verifikasi TKT
    null, null,  -- TODO: verifikasi tanggal (legacy: "Ditutup 11 November 2026")
    false,
    'https://risbang.kemdiktisaintek.go.id/talenta/', null, true, 10
  ),
  (
    'pengujian-produk-inovasi-kesehatan', 2, 'Pengujian Produk Inovasi Kesehatan',
    'Mendukung pengujian dan validasi produk inovasi di bidang kesehatan untuk mempercepat hilirisasi hasil riset.',
    'Program ini mendukung pengujian dan validasi produk inovasi di bidang kesehatan untuk mempercepat hilirisasi hasil riset menuju komersialisasi atau penerapan di fasilitas kesehatan.',
    array['Mempercepat uji klinis/pre-klinis produk inovasi kesehatan',
          'Meningkatkan kesiapterapan teknologi (TKT)',
          'Mendorong kolaborasi riset-industri kesehatan'],
    array['Peneliti/institusi dengan produk inovasi kesehatan',
          'Dokumen TKT minimal sesuai panduan',
          'Mitra pengujian (jika diperlukan)'],
    array['Laporan hasil pengujian',
          'Data validasi produk',
          'Rekomendasi hilirisasi'],
    'brin', 'D. Pemanfaatan Risnov', 'LPDP', 'LPDP – skema Hilirisasi',
    'Sesuai kontrak', 'Sistem BRIN / BIMA',
    null, null,  -- TODO: verifikasi TKT
    null, null,  -- TODO: verifikasi tanggal
    true,        -- legacy: "Dibuka Sepanjang Tahun" — TODO: verifikasi
    'https://pendanaan-risnov.brin.go.id/program/eyJpdiI6IkI3dDJ6aytaVDh3UHl2ZzRxRTNleFE9PSIsInZhbHVlIjoiSTF3dDBTMEtMaHFPc2xuV2cwaXovdz09IiwibWFjIjoiZTY2MDMwMzcxMzkxM2E5MjQ2M2ZlOGNkMzAxZmVkNDA2ZGVhMTk5MTI1ZTQ4ODc1NDM0NjRkOWViYmEyMzNiYiIsInRhZyI6IiJ9',
    null, true, 10
  ),
  (
    'riim-ekspedisi', 1,
    'RIIM Ekspedisi dan Eksplorasi Keanekaragaman Hayati dan Geologi Maritim Perairan Indonesia',
    'Mendukung eksplorasi keanekaragaman hayati dan geologi maritim di perairan Indonesia.',
    'Program RIIM Ekspedisi mendukung kegiatan eksplorasi keanekaragaman hayati dan geologi maritim di perairan Indonesia untuk menghasilkan data ilmiah baru dan memperkuat pengetahuan sumber daya laut nasional.',
    array['Mengumpulkan data keanekaragaman hayati dan geologi maritim',
          'Meningkatkan kapasitas ekspedisi ilmiah nasional',
          'Mendukung kebijakan pengelolaan sumber daya laut'],
    array['Tim peneliti dengan pengalaman ekspedisi/lapangan',
          'Proposal metodologi yang jelas',
          'Izin dan dukungan institusi terkait'],
    array['Dataset ilmiah ekspedisi',
          'Publikasi ilmiah',
          'Koleksi spesimen / sampel (jika relevan)'],
    'brin', 'D. Pendanaan Risnov', 'LPDP', 'LPDP – skema Fundamental / RIIM',
    'Sesuai kontrak', 'Sistem BRIN',
    null, null,  -- TODO: verifikasi TKT
    null, null,  -- TODO: verifikasi tanggal
    true,        -- legacy: "Dibuka Sepanjang Tahun" — TODO: verifikasi
    'https://pendanaan-risnov.brin.go.id/program/eyJpdiI6IkZoSDdtZGtZV1g5dkxya21SZXhmRVE9PSIsInZhbHVlIjoib3o4MmFUMVBneUFTMFJraitZOGpuUT09IiwibWFjIjoiOTg4YTRiNjc4NmQzMTc4OGQzMDE4N2MyZGUwYjAyYTk1NzY0YzE2YjFjMWU1ODE1ZTg5ZTYzYWY1ZjI2YjM1YiIsInRhZyI6IiJ9',
    null, true, 20
  )
on conflict (slug) do update set
  category_id    = excluded.category_id,
  title          = excluded.title,
  summary        = excluded.summary,
  about          = excluded.about,
  goals          = excluded.goals,
  requirements   = excluded.requirements,
  outputs        = excluded.outputs,
  org            = excluded.org,
  unit           = excluded.unit,
  funding_source = excluded.funding_source,
  funding_detail = excluded.funding_detail,
  duration       = excluded.duration,
  channel        = excluded.channel,
  is_always_open = excluded.is_always_open,
  apply_url      = excluded.apply_url,
  is_published   = excluded.is_published,
  sort_order     = excluded.sort_order;

-- -----------------------------------------------------------------------------
-- 3. DATA CONTOH — 4 program Riset Hulu sesuai mockup Frame 2 (02-pemetaan.png)
--
--    ⚠ Ini data contoh untuk demo/pengembangan, BUKAN data resmi.
--      Semua slug diawali `contoh-`. Hapus sebelum produksi dengan:
--        delete from public.programs where slug like 'contoh-%';
--
--    Tanggal dihitung relatif terhadap "hari ini" zona Asia/Jakarta, sehingga
--    status yang dihasilkan selalu sesuai mockup kapan pun seed dijalankan:
--      contoh-penelitian-reguler-bima        → Dibuka
--      contoh-penelitian-kerja-sama-antar-pt → Dibuka
--      contoh-riset-pembangunan-berkelanjutan→ Akan Dibuka
--      contoh-pui-pt                         → Ditutup
-- -----------------------------------------------------------------------------
with d as (
  select (now() at time zone 'Asia/Jakarta')::date as today
),
src as (
  select
    v.slug, v.title, v.tkt_start, v.tkt_end,
    d.today + v.open_offset  as open_date,
    d.today + v.close_offset as close_date,
    v.sort_order
  from d,
  (values
    ('contoh-penelitian-reguler-bima',
       'Penelitian Reguler BIMA',                         1::smallint, 4::smallint, -30,  30, 1),
    ('contoh-penelitian-kerja-sama-antar-pt',
       'Penelitian Kerja Sama antar Perguruan Tinggi',    1::smallint, 4::smallint, -14,  30, 2),
    ('contoh-riset-pembangunan-berkelanjutan',
       'Pendanaan Riset Pembangunan Berkelanjutan',       1::smallint, 9::smallint,  14,  60, 3),
    ('contoh-pui-pt',
       'Pusat Unggulan Iptek Perguruan Tinggi (PUI-PT)',  1::smallint, 9::smallint, -90, -10, 4)
  ) as v(slug, title, tkt_start, tkt_end, open_offset, close_offset, sort_order)
)
insert into public.programs (
  slug, category_id, title, summary, about, goals, requirements, outputs,
  org, unit, funding_source, funding_detail, duration, channel,
  tkt_start, tkt_end, open_date, close_date, is_always_open,
  apply_url, guide_url, timeline, is_published, sort_order
)
select
  src.slug,
  1,                                   -- riset-hulu
  src.title,
  '[Data contoh] Deskripsi singkat ' || src.title || '.',
  '[Data contoh] Deskripsi lengkap program ' || src.title || ' untuk keperluan demo antarmuka.',
  array['[Data contoh] Tujuan pertama', '[Data contoh] Tujuan kedua'],
  array['[Data contoh] Dosen tetap perguruan tinggi', '[Data contoh] Proposal sesuai panduan'],
  array['[Data contoh] Publikasi ilmiah', '[Data contoh] Laporan akhir'],
  'risbang', 'DPPM', 'APBN', '[Data contoh] APBN',
  'Kontrak 3 Tahun', 'BIMA',
  src.tkt_start, src.tkt_end,
  src.open_date, src.close_date, false,
  'https://bima.kemdiktisaintek.go.id/', null,
  jsonb_build_array(
    jsonb_build_object('label', 'Pembukaan Pendaftaran', 'date', to_char(src.open_date, 'YYYY-MM-DD')),
    jsonb_build_object('label', 'Penutupan Pendaftaran', 'date', to_char(src.close_date, 'YYYY-MM-DD')),
    jsonb_build_object('label', 'Pengumuman Hasil',      'date', to_char(src.close_date + 30, 'YYYY-MM-DD'))
  ),
  true,
  src.sort_order
from src
on conflict (slug) do update set
  title      = excluded.title,
  tkt_start  = excluded.tkt_start,
  tkt_end    = excluded.tkt_end,
  open_date  = excluded.open_date,
  close_date = excluded.close_date,
  timeline   = excluded.timeline,
  sort_order = excluded.sort_order;

-- -----------------------------------------------------------------------------
-- 4. DATA CONTOH TAMBAHAN — 12 program untuk keempat kategori
--
--    ⚠ Data contoh untuk demo/pengembangan, BUKAN data resmi. Slug diawali
--      `contoh-` sehingga ikut terhapus oleh:
--        delete from public.programs where slug like 'contoh-%';
--
--    Tanggal relatif terhadap hari ini (WIB). Variasi status per kategori:
--    Dibuka, Akan Dibuka, Ditutup, dan "sepanjang tahun" (is_always_open).
--    Rentang TKT disebar ke tiga kelompok (1–3, 4–6, 7–9) agar peta TKT terisi.
-- -----------------------------------------------------------------------------
with d as (
  select (now() at time zone 'Asia/Jakarta')::date as today
),
src as (
  select
    v.*,
    case when v.always_open then null else d.today + v.open_offset  end as open_date,
    case when v.always_open then null else d.today + v.close_offset end as close_date
  from d,
  (values
    -- Riset Hulu (1)
    ('contoh-penelitian-dosen-pemula', 1::smallint,
       'Penelitian Dosen Pemula',
       'Pendanaan penelitian bagi dosen yang baru memulai karier riset untuk membangun rekam jejak ilmiah.',
       1::smallint, 3::smallint, -7, 45, false, 'Kontrak 1 Tahun', 'risbang', 'DPPM', 'APBN', 'BIMA', 5),
    ('contoh-penelitian-fundamental-reguler', 1::smallint,
       'Penelitian Fundamental Reguler',
       'Riset dasar untuk menemukan pengetahuan baru, teori, atau model yang menjadi landasan riset terapan.',
       1::smallint, 3::smallint, 21, 75, false, 'Kontrak 2 Tahun', 'risbang', 'DPPM', 'APBN', 'BIMA', 6),

    -- Riset Hilir (2)
    ('contoh-riset-terapan-industri', 2::smallint,
       'Riset Terapan Bersama Industri',
       'Kolaborasi perguruan tinggi dan mitra industri untuk menguji teknologi di lingkungan yang relevan.',
       4::smallint, 6::smallint, -10, 40, false, 'Kontrak 2 Tahun', 'risbang', 'DPPM', 'APBN', 'BIMA', 1),
    ('contoh-pengembangan-prototipe', 2::smallint,
       'Pengembangan Prototipe Teknologi',
       'Pendanaan pembuatan dan demonstrasi prototipe hasil riset sebelum diproduksi.',
       5::smallint, 7::smallint, 30, 90, false, 'Kontrak 1 Tahun', 'risbang', 'DBTPP', 'LPDP', 'BIMA', 2),
    ('contoh-hilirisasi-produk-inovasi', 2::smallint,
       'Hilirisasi Produk Inovasi',
       'Mendorong produk hasil riset yang sudah teruji agar siap diproduksi dan dipasarkan bersama mitra.',
       7::smallint, 9::smallint, -120, -20, false, 'Kontrak 1 Tahun', 'risbang', 'DBTPP', 'LPDP', 'BIMA', 3),
    ('contoh-uji-sertifikasi-produk', 2::smallint,
       'Fasilitasi Uji dan Sertifikasi Produk',
       'Bantuan biaya pengujian, standardisasi, dan sertifikasi produk inovasi menjelang komersialisasi.',
       7::smallint, 8::smallint, 0, 0, true, 'Sesuai kontrak', 'brin', 'D. Pemanfaatan Risnov', 'LPDP', 'Sistem BRIN', 4),

    -- Pengabdian kepada Masyarakat (3)
    ('contoh-pemberdayaan-berbasis-masyarakat', 3::smallint,
       'Pemberdayaan Berbasis Masyarakat',
       'Penerapan hasil riset untuk menyelesaikan persoalan nyata komunitas bersama mitra masyarakat.',
       6::smallint, 8::smallint, -5, 35, false, 'Kontrak 1 Tahun', 'risbang', 'DPPM', 'APBN', 'BIMA', 1),
    ('contoh-desa-binaan-teknologi', 3::smallint,
       'Desa Binaan Teknologi Tepat Guna',
       'Pendampingan desa dalam mengadopsi teknologi tepat guna hasil riset perguruan tinggi.',
       7::smallint, 9::smallint, 45, 100, false, 'Kontrak 2 Tahun', 'risbang', 'DPPM', 'APBN', 'BIMA', 2),
    ('contoh-kosabangsa', 3::smallint,
       'Kolaborasi Sosial Membangun Masyarakat',
       'Kemitraan perguruan tinggi pelaksana dan pendamping untuk menerapkan inovasi di daerah sasaran.',
       6::smallint, 9::smallint, -150, -40, false, 'Kontrak 1 Tahun', 'risbang', 'DPPM', 'APBN', 'BIMA', 3),

    -- Talenta Riset (4)
    ('contoh-magang-riset-mahasiswa', 4::smallint,
       'Magang Riset Mahasiswa',
       'Kesempatan mahasiswa bergabung dalam kelompok riset untuk mengasah kemampuan meneliti.',
       1::smallint, 4::smallint, -20, 25, false, '6 Bulan', 'risbang', 'DBTPP', 'APBN', 'BIMA', 1),
    ('contoh-postdoktoral', 4::smallint,
       'Program Postdoktoral',
       'Penempatan doktor muda di kelompok riset unggulan untuk memperkuat produktivitas riset.',
       2::smallint, 6::smallint, 0, 0, true, '2 Tahun', 'brin', 'D. Pendanaan Risnov', 'LPDP', 'Sistem BRIN', 2),
    ('contoh-visiting-researcher', 4::smallint,
       'Visiting Researcher',
       'Pertukaran peneliti dengan institusi mitra luar negeri untuk memperluas jejaring riset.',
       3::smallint, 7::smallint, 10, 60, false, '3–12 Bulan', 'risbang', 'DBTPP', 'LPDP', 'BIMA', 3)
  ) as v(slug, category_id, title, summary, tkt_start, tkt_end,
         open_offset, close_offset, always_open, duration, org, unit, funding_source, channel, sort_order)
)
insert into public.programs (
  slug, category_id, title, summary, about, goals, requirements, outputs,
  org, unit, funding_source, funding_detail, duration, channel,
  tkt_start, tkt_end, open_date, close_date, is_always_open,
  apply_url, guide_url, timeline, is_published, sort_order
)
select
  src.slug,
  src.category_id,
  src.title,
  '[Data contoh] ' || src.summary,
  '[Data contoh] Program ' || src.title || '. ' || src.summary
    || ' Teks ini dipakai untuk demo antarmuka dan perlu diganti dengan isi resmi.',
  array['[Data contoh] Meningkatkan mutu dan dampak hasil riset',
        '[Data contoh] Memperkuat kolaborasi perguruan tinggi dan mitra',
        '[Data contoh] Menaikkan tingkat kesiapterapan teknologi'],
  array['[Data contoh] Dosen/peneliti tetap di institusi pengusul',
        '[Data contoh] Proposal mengikuti format panduan',
        '[Data contoh] Surat dukungan institusi atau mitra'],
  array['[Data contoh] Laporan akhir kegiatan',
        '[Data contoh] Publikasi atau kekayaan intelektual',
        '[Data contoh] Bukti kenaikan TKT'],
  src.org, src.unit, src.funding_source,
  '[Data contoh] ' || src.funding_source || ' – skema ' || src.title,
  src.duration, src.channel,
  src.tkt_start, src.tkt_end,
  src.open_date, src.close_date, src.always_open,
  case when src.org = 'brin' then 'https://pendanaan-risnov.brin.go.id/'
       else 'https://bima.kemdiktisaintek.go.id/' end,
  null,
  case when src.always_open then '[]'::jsonb
  else jsonb_build_array(
    jsonb_build_object('label', 'Pembukaan Pendaftaran', 'date', to_char(src.open_date, 'YYYY-MM-DD')),
    jsonb_build_object('label', 'Penutupan Pendaftaran', 'date', to_char(src.close_date, 'YYYY-MM-DD')),
    jsonb_build_object('label', 'Seleksi Proposal',      'date', to_char(src.close_date + 14, 'YYYY-MM-DD')),
    jsonb_build_object('label', 'Pengumuman Hasil',      'date', to_char(src.close_date + 30, 'YYYY-MM-DD'))
  ) end,
  true,
  src.sort_order
from src
on conflict (slug) do update set
  category_id    = excluded.category_id,
  title          = excluded.title,
  summary        = excluded.summary,
  about          = excluded.about,
  goals          = excluded.goals,
  requirements   = excluded.requirements,
  outputs        = excluded.outputs,
  org            = excluded.org,
  unit           = excluded.unit,
  funding_source = excluded.funding_source,
  funding_detail = excluded.funding_detail,
  duration       = excluded.duration,
  channel        = excluded.channel,
  tkt_start      = excluded.tkt_start,
  tkt_end        = excluded.tkt_end,
  open_date      = excluded.open_date,
  close_date     = excluded.close_date,
  is_always_open = excluded.is_always_open,
  apply_url      = excluded.apply_url,
  timeline       = excluded.timeline,
  is_published   = excluded.is_published,
  sort_order     = excluded.sort_order;

-- -----------------------------------------------------------------------------
-- 5. Skema & ruang lingkup BIMA Penelitian Tahun 2026
--    Sumber: Panduan Penelitian dan Pengabdian kepada Masyarakat Tahun 2026 (DPPM).
--    Rincian baru diisi untuk PDP-Afirmasi dan PDP; ruang lingkup lain menunggu dilengkapi admin.
--    TKT program diisi 1–6 (gabungan Skema Dasar 1–3 dan Terapan 4–6) hanya bila masih kosong.
-- -----------------------------------------------------------------------------
update public.programs
set
  tkt_start = coalesce(tkt_start, 1),
  tkt_end   = coalesce(tkt_end, 6),
  schemes   = $json$[
    {
      "name": "Skema Penelitian Dasar",
      "tkt_start": 1,
      "tkt_end": 3,
      "scopes": [
        {
          "slug": "pdp-afirmasi",
          "name": "Penelitian Dosen Pemula Afirmasi (PDP-Afirmasi)",
          "description": "Penelitian Dosen Pemula Afirmasi adalah skema penelitian khusus untuk para dosen pemula yang belum pernah mendapatkan pendanaan penelitian dari DPPM Ditjen Risbang dan berasal dari perguruan tinggi yang berada di luar wilayah Jawa, Bali, dan Sulawesi Selatan. Skema ini bertujuan untuk membuka kesempatan yang lebih luas kepada para dosen pemula di wilayah sasaran untuk dapat meningkatkan kapasitasnya dalam melaksanakan penelitian.",
          "outputs": [
            "Luaran wajib berupa satu artikel di jurnal bereputasi nasional (terakreditasi SINTA 1 sampai SINTA 6)",
            "Besaran dana penelitian maksimal Rp30.000.000",
            "Jangka waktu penelitian 1 tahun"
          ],
          "requirements": [
            "Ketua dan anggota pengusul memiliki jabatan fungsional maksimal lektor, memiliki ID SINTA, dan berasal dari perguruan tinggi klaster pratama dan binaan",
            "Ketua pengusul berasal dari semua provinsi di luar Jawa, Bali, dan Sulawesi Selatan",
            "Ketua dan anggota pengusul belum pernah menerima pendanaan dari DPPM Ditjen Risbang (atau nama satker pengelola program sebelumnya)",
            "Anggota pengusul 1–2 orang"
          ]
        },
        {
          "slug": "pdp",
          "name": "Penelitian Dosen Pemula (PDP)",
          "description": "Penelitian Dosen Pemula dimaksudkan agar para peneliti pemula dapat meningkatkan kemampuan dalam melaksanakan penelitian.",
          "outputs": [
            "Luaran wajib berupa satu artikel di jurnal bereputasi nasional (terakreditasi SINTA 1 sampai SINTA 4) atau satu artikel di jurnal bereputasi internasional",
            "Besaran dana penelitian maksimal Rp50.000.000",
            "Jangka waktu penelitian 1 (satu) tahun"
          ],
          "requirements": [
            "Ketua pengusul dan anggota memiliki jabatan fungsional maksimal lektor yang berasal dari perguruan tinggi klaster madya, pratama, binaan, utama, dan mandiri, serta memiliki SINTA Score Overall maksimal 299 untuk bidang saintek dan 99 untuk bidang soshum dan seni",
            "Anggota pengusul minimal 2 orang",
            "Dosen yang sudah mendapatkan pendanaan PDP sebanyak 2 (dua) kali sebagai ketua tidak dapat mengusulkan skema ini"
          ]
        },
        { "slug": "ptm", "name": "Penelitian Pascasarjana – Penelitian Tesis Magister (PTM)", "description": "", "outputs": [], "requirements": [] },
        { "slug": "pdd", "name": "Penelitian Pascasarjana – Penelitian Disertasi Doktor (PDD)", "description": "", "outputs": [], "requirements": [] },
        { "slug": "pmdsu", "name": "Program Magister menuju Doktor Sarjana Unggul (PMDSU)", "description": "", "outputs": [], "requirements": [] },
        { "slug": "penelitian-fundamental", "name": "Penelitian Fundamental", "description": "", "outputs": [], "requirements": [] },
        { "slug": "pkpt", "name": "Penelitian Kerja Sama antar Perguruan Tinggi (PKPT)", "description": "", "outputs": [], "requirements": [] }
      ]
    },
    {
      "name": "Skema Penelitian Terapan",
      "tkt_start": 4,
      "tkt_end": 6,
      "scopes": [
        { "slug": "terapan-luaran-prototipe", "name": "Penelitian Terapan Luaran Prototipe", "description": "", "outputs": [], "requirements": [] },
        { "slug": "terapan-luaran-model", "name": "Penelitian Terapan Luaran Model", "description": "", "outputs": [], "requirements": [] }
      ]
    }
  ]$json$::jsonb
where slug = 'bima-penelitian-2026';
