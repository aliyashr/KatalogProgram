import { formatDateId, todayInJakarta } from './date';

describe('todayInJakarta', () => {
  it('memakai zona Asia/Jakarta (UTC+7), bukan UTC', () => {
    // 31 Des 2026 16:59 UTC = 23:59 WIB → masih 31 Des
    expect(todayInJakarta(new Date('2026-12-31T16:59:00Z'))).toBe('2026-12-31');
    // 31 Des 2026 17:00 UTC = 00:00 WIB 1 Jan 2027
    expect(todayInJakarta(new Date('2026-12-31T17:00:00Z'))).toBe('2027-01-01');
  });
});

describe('formatDateId', () => {
  it('memformat tanggal dalam bahasa Indonesia', () => {
    expect(formatDateId('2026-12-31')).toBe('31 Desember 2026');
    expect(formatDateId('2027-01-06')).toBe('6 Januari 2027');
  });

  it('menolak tanggal tidak valid', () => {
    expect(() => formatDateId('bukan-tanggal')).toThrow();
  });
});
