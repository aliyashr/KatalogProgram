import {
  formatDaysLeft,
  getClosingLabel,
  getDaysUntilClose,
  getProgramStatus,
  getStatusLabel,
  type StatusInput,
} from './status';

const p = (over: Partial<StatusInput> = {}): StatusInput => ({
  open_date: '2026-06-01',
  close_date: '2026-12-31',
  is_always_open: false,
  ...over,
});

describe('getProgramStatus', () => {
  it('is_always_open → open, apa pun tanggalnya', () => {
    expect(getProgramStatus(p({ is_always_open: true }), '2030-01-01')).toBe('open');
    expect(
      getProgramStatus(
        p({ is_always_open: true, open_date: null, close_date: null }),
        '2026-01-01',
      ),
    ).toBe('open');
  });

  it('tanpa open_date dan tidak sepanjang tahun → soon (tanggal belum diumumkan)', () => {
    expect(getProgramStatus(p({ open_date: null, close_date: null }), '2026-07-01')).toBe('soon');
    expect(getProgramStatus(p({ open_date: null }), '2026-07-01')).toBe('soon');
  });

  it('sebelum open_date → soon', () => {
    expect(getProgramStatus(p(), '2026-05-31')).toBe('soon');
  });

  it('hari H buka dihitung Dibuka', () => {
    expect(getProgramStatus(p(), '2026-06-01')).toBe('open');
  });

  it('di antara buka dan tutup → open', () => {
    expect(getProgramStatus(p(), '2026-09-15')).toBe('open');
  });

  it('hari H tutup dihitung Dibuka', () => {
    expect(getProgramStatus(p(), '2026-12-31')).toBe('open');
  });

  it('sehari setelah close_date → closed', () => {
    expect(getProgramStatus(p(), '2027-01-01')).toBe('closed');
  });

  it('sudah buka tanpa close_date → tetap open', () => {
    expect(getProgramStatus(p({ close_date: null }), '2030-01-01')).toBe('open');
  });

  it('default today memakai tanggal Jakarta', () => {
    vi.useFakeTimers();
    try {
      // 17:30 UTC 31 Des = 00:30 WIB 1 Jan → sudah lewat close_date
      vi.setSystemTime(new Date('2026-12-31T17:30:00Z'));
      expect(getProgramStatus(p())).toBe('closed');
      // 16:30 UTC 31 Des = 23:30 WIB 31 Des → hari H tutup
      vi.setSystemTime(new Date('2026-12-31T16:30:00Z'));
      expect(getProgramStatus(p())).toBe('open');
    } finally {
      vi.useRealTimers();
    }
  });
});

describe('getStatusLabel', () => {
  it('Dibuka dengan close_date', () => {
    expect(getStatusLabel(p(), '2026-12-01')).toBe('Dibuka s.d. 31 Desember 2026');
  });

  it('Dibuka pada hari H tutup', () => {
    expect(getStatusLabel(p(), '2026-12-31')).toBe('Dibuka s.d. 31 Desember 2026');
  });

  it('Dibuka sepanjang tahun', () => {
    expect(getStatusLabel(p({ is_always_open: true }), '2026-12-01')).toBe(
      'Dibuka sepanjang tahun',
    );
  });

  it('Dibuka tanpa close_date', () => {
    expect(getStatusLabel(p({ close_date: null }), '2026-12-01')).toBe('Dibuka');
  });

  it('Akan dibuka dengan tanggal', () => {
    expect(
      getStatusLabel(p({ open_date: '2027-01-06', close_date: '2027-03-01' }), '2026-12-01'),
    ).toBe('Akan dibuka 6 Januari 2027');
  });

  it('Akan dibuka tanpa tanggal', () => {
    expect(getStatusLabel(p({ open_date: null, close_date: null }), '2026-12-01')).toBe(
      'Akan dibuka',
    );
  });

  it('Ditutup', () => {
    expect(getStatusLabel(p(), '2027-01-01')).toBe('Ditutup');
  });
});

describe('getClosingLabel', () => {
  it('tanggal tutup ringkas', () => {
    expect(getClosingLabel(p({ close_date: '2026-12-15' }))).toBe('Ditutup 15 Des 2026');
  });

  it('sepanjang tahun', () => {
    expect(getClosingLabel(p({ is_always_open: true }))).toBe('Sepanjang tahun');
  });

  it('tanpa tanggal tutup', () => {
    expect(getClosingLabel(p({ close_date: null }))).toBe('Tanggal tutup belum diumumkan');
  });
});

describe('getDaysUntilClose & formatDaysLeft', () => {
  it('menghitung sisa hari kalender', () => {
    expect(getDaysUntilClose(p(), '2026-12-01')).toBe(30);
    expect(getDaysUntilClose(p(), '2026-12-31')).toBe(0);
  });

  it('null untuk sepanjang tahun atau tanpa tanggal tutup', () => {
    expect(getDaysUntilClose(p({ is_always_open: true }), '2026-12-01')).toBeNull();
    expect(getDaysUntilClose(p({ close_date: null }), '2026-12-01')).toBeNull();
  });

  it('label sisa hari', () => {
    expect(formatDaysLeft(0)).toBe('Hari terakhir');
    expect(formatDaysLeft(1)).toBe('1 hari lagi');
    expect(formatDaysLeft(12)).toBe('12 hari lagi');
  });
});

describe('status_override (dipaksa admin)', () => {
  it('menimpa status dari tanggal; null/tidak dikenal → otomatis', () => {
    const inRange = p();
    expect(getProgramStatus({ ...inRange, status_override: 'closed' }, '2026-07-01')).toBe(
      'closed',
    );
    expect(getProgramStatus({ ...inRange, status_override: 'soon' }, '2026-07-01')).toBe('soon');
    expect(getProgramStatus({ ...inRange, status_override: 'open' }, '2027-02-01')).toBe('open');
    expect(getProgramStatus({ ...inRange, status_override: null }, '2026-07-01')).toBe('open');
    expect(getProgramStatus({ ...inRange, status_override: 'x' }, '2026-07-01')).toBe('open');
  });

  it('label polos bila berbeda dari tanggal, label bertanggal bila sama', () => {
    expect(getStatusLabel({ ...p(), status_override: 'closed' }, '2026-07-01')).toBe('Ditutup');
    expect(getStatusLabel({ ...p(), status_override: 'open' }, '2027-02-01')).toBe('Dibuka');
    expect(getStatusLabel({ ...p(), status_override: 'open' }, '2026-07-01')).toBe(
      'Dibuka s.d. 31 Desember 2026',
    );
  });

  it('sisa hari hanya untuk status Dibuka dan tanggal tutup yang belum lewat', () => {
    expect(getDaysUntilClose({ ...p(), status_override: 'closed' }, '2026-12-30')).toBeNull();
    expect(getDaysUntilClose({ ...p(), status_override: 'open' }, '2027-01-05')).toBeNull();
    expect(getDaysUntilClose({ ...p(), status_override: 'open' }, '2026-12-30')).toBe(1);
  });
});
