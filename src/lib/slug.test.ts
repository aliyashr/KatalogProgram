import { pickFreeSlug, SLUG_PATTERN, slugify } from './slug';

describe('slugify', () => {
  it.each([
    ['BIMA Penelitian Fundamental 2026', 'bima-penelitian-fundamental-2026'],
    ['  Riset & Inovasi — Tahap II  ', 'riset-inovasi-tahap-ii'],
    ['Pengabdian Masyarakat (PKM)', 'pengabdian-masyarakat-pkm'],
    ['Café Ilmiah', 'cafe-ilmiah'],
    ['---', ''],
  ])('%s → %s', (input, expected) => {
    expect(slugify(input)).toBe(expected);
  });

  it('hasilnya selalu lolos pola slug database dan maksimal 80 karakter', () => {
    const slug = slugify(`${'Judul Sangat Panjang '.repeat(10)}Akhir`);
    expect(slug.length).toBeLessThanOrEqual(80);
    expect(slug).toMatch(SLUG_PATTERN);
  });
});

describe('pickFreeSlug', () => {
  it('memakai slug dasar bila belum dipakai', () => {
    expect(pickFreeSlug('riset-dasar', ['riset-dasar-lain'])).toBe('riset-dasar');
  });

  it('menambah akhiran angka berikutnya yang kosong', () => {
    expect(pickFreeSlug('riset-dasar', ['riset-dasar'])).toBe('riset-dasar-2');
    expect(pickFreeSlug('riset-dasar', ['riset-dasar', 'riset-dasar-2', 'riset-dasar-4'])).toBe(
      'riset-dasar-3',
    );
  });
});
