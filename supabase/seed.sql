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
