-- Nama kategori "Pengabdian" → "Pengabdian kepada Masyarakat".
-- Slug tetap `pengabdian`, jadi tautan /kategori/pengabdian tidak berubah.
update public.categories
set name = 'Pengabdian kepada Masyarakat'
where slug = 'pengabdian';
