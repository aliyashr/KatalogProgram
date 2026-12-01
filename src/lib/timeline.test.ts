import { isReached, parseTimeline } from './timeline';

describe('parseTimeline', () => {
  it('mengurutkan berdasarkan tanggal dan merapikan label', () => {
    expect(
      parseTimeline([
        { label: 'Pengumuman', date: '2027-02-01' },
        { label: '  Pembukaan  ', date: '2026-12-15' },
      ]),
    ).toEqual([
      { label: 'Pembukaan', date: '2026-12-15' },
      { label: 'Pengumuman', date: '2027-02-01' },
    ]);
  });

  it('membuang entri yang tidak valid', () => {
    expect(
      parseTimeline([
        { label: 'Tanpa tanggal' },
        { label: '', date: '2026-12-15' },
        { label: 'Format salah', date: '15/12/2026' },
        'teks',
        null,
        [1, 2],
        { label: 'Valid', date: '2026-12-15' },
      ]),
    ).toEqual([{ label: 'Valid', date: '2026-12-15' }]);
  });

  it('nilai bukan array → kosong', () => {
    expect(parseTimeline(null)).toEqual([]);
    expect(parseTimeline({ label: 'x', date: '2026-01-01' })).toEqual([]);
  });
});

describe('isReached', () => {
  const item = { label: 'Pembukaan', date: '2026-12-15' };
  it('tanggal lewat atau hari ini → tercapai; yang akan datang → belum', () => {
    expect(isReached(item, '2026-12-16')).toBe(true);
    expect(isReached(item, '2026-12-15')).toBe(true);
    expect(isReached(item, '2026-12-14')).toBe(false);
  });
});
