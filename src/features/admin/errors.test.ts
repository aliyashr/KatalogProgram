import { AdminDataError, describeError, FORBIDDEN_MESSAGE } from './errors';

describe('describeError', () => {
  it('insert ditolak RLS (42501) → pesan hak akses', () => {
    const rls = {
      code: '42501',
      message: 'new row violates row-level security policy for table "programs"',
    };
    expect(describeError(rls)).toBe(FORBIDDEN_MESSAGE);
  });

  it('upload storage ditolak RLS (403) → pesan hak akses', () => {
    expect(
      describeError({ statusCode: '403', message: 'new row violates row-level security policy' }),
    ).toBe(FORBIDDEN_MESSAGE);
  });

  it('update/delete 0 baris memakai pesan dari AdminDataError', () => {
    expect(describeError(new AdminDataError('no-rows', 'Tidak tersimpan.'))).toBe(
      'Tidak tersimpan.',
    );
  });

  it('memetakan kode lain', () => {
    expect(describeError({ code: '23505', message: 'duplicate key' })).toMatch(/bentrok/);
    expect(describeError({ code: '23514', message: 'check constraint' })).toMatch(/aturan/);
    expect(describeError({ code: 'PGRST301', message: 'JWT expired' })).toMatch(/Sesi/);
    expect(describeError(new TypeError('Failed to fetch'))).toMatch(/koneksi internet/);
    expect(describeError('aneh')).toMatch(/tidak terduga/);
  });
});
