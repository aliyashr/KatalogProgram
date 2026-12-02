import type { Program } from '../../lib/supabase';
import {
  EMPTY_PROGRAM_FORM,
  programFormSchema,
  toFormValues,
  toProgramPayload,
  type ProgramFormValues,
} from './programSchema';

const valid: ProgramFormValues = {
  ...EMPTY_PROGRAM_FORM,
  title: 'Program Uji',
  category_id: '1',
  tkt_start: '3',
  tkt_end: '6',
  open_date: '2026-01-01',
  close_date: '2026-03-31',
};

function issuesOf(values: ProgramFormValues): Record<string, string> {
  const result = programFormSchema.safeParse(values);
  if (result.success) return {};
  return Object.fromEntries(result.error.issues.map((i) => [i.path.join('.'), i.message]));
}

describe('programFormSchema', () => {
  it('menerima data valid', () => {
    expect(issuesOf(valid)).toEqual({});
  });

  describe('TKT', () => {
    it('menolak TKT awal > TKT akhir', () => {
      expect(issuesOf({ ...valid, tkt_start: '7', tkt_end: '4' })).toEqual({
        tkt_end: 'TKT akhir tidak boleh lebih kecil dari TKT awal.',
      });
    });

    it('menolak bila hanya salah satu TKT diisi', () => {
      expect(issuesOf({ ...valid, tkt_end: '' })).toHaveProperty('tkt_end', 'Pilih TKT akhir.');
      expect(issuesOf({ ...valid, tkt_start: '' })).toHaveProperty('tkt_start', 'Pilih TKT awal.');
    });

    it('menolak nilai di luar 1–9', () => {
      expect(issuesOf({ ...valid, tkt_end: '10' })).toHaveProperty('tkt_end');
    });

    it('TKT wajib diisi (tidak ada opsi Lintas TKT)', () => {
      expect(issuesOf({ ...valid, tkt_start: '', tkt_end: '' })).toEqual({
        tkt_start: 'Pilih TKT awal.',
        tkt_end: 'Pilih TKT akhir.',
      });
    });

    it('TKT tunggal (awal = akhir) valid', () => {
      expect(issuesOf({ ...valid, tkt_start: '5', tkt_end: '5' })).toEqual({});
    });
  });

  describe('tanggal', () => {
    it('menolak tanggal tutup sebelum tanggal buka', () => {
      expect(issuesOf({ ...valid, open_date: '2026-05-01', close_date: '2026-04-30' })).toEqual({
        close_date: 'Tanggal tutup tidak boleh sebelum tanggal buka.',
      });
    });

    it('tanggal buka = tanggal tutup valid', () => {
      expect(issuesOf({ ...valid, open_date: '2026-05-01', close_date: '2026-05-01' })).toEqual({});
    });

    it('menolak tanggal tutup tanpa tanggal buka', () => {
      expect(issuesOf({ ...valid, open_date: '' })).toHaveProperty('open_date');
    });

    it('menolak tanggal yang tidak ada di kalender', () => {
      expect(issuesOf({ ...valid, close_date: '2026-02-30' })).toHaveProperty('close_date');
    });

    it('"Dibuka sepanjang tahun" mengabaikan urutan tanggal', () => {
      expect(
        issuesOf({
          ...valid,
          is_always_open: true,
          open_date: '2026-05-01',
          close_date: '2026-01-01',
        }),
      ).toEqual({});
    });

    it('kedua tanggal kosong valid (jadwal belum diumumkan)', () => {
      expect(issuesOf({ ...valid, open_date: '', close_date: '' })).toEqual({});
    });
  });

  it('memvalidasi URL pengajuan', () => {
    expect(issuesOf({ ...valid, apply_url: 'bima.kemdikbud.go.id' })).toHaveProperty('apply_url');
    expect(issuesOf({ ...valid, apply_url: 'javascript:alert(1)' })).toHaveProperty('apply_url');
    expect(issuesOf({ ...valid, apply_url: 'https://bima.example.go.id/' })).toEqual({});
  });

  it('memvalidasi field wajib', () => {
    const issues = issuesOf({ ...valid, title: '  ', category_id: '' });
    expect(Object.keys(issues).sort()).toEqual(['category_id', 'title']);
  });

  it('baris timeline wajib punya nama dan tanggal', () => {
    const issues = issuesOf({ ...valid, timeline: [{ label: '', date: '' }] });
    expect(issues).toHaveProperty('timeline.0.label');
    expect(issues).toHaveProperty('timeline.0.date');
  });
});

describe('toProgramPayload', () => {
  it('mengubah nilai form ke kolom DB', () => {
    const payload = toProgramPayload({
      ...valid,
      summary: '  ',
      about: ' Tentang ',
      goals: ' Satu \n\n- Dua\r\n3. Tiga ',
      timeline: [
        { label: 'Tutup', date: '2026-03-31' },
        { label: 'Buka', date: '2026-01-01' },
      ],
      apply_url: ' https://contoh.go.id ',
      sort_order: '3',
    });
    // org & funding_detail tidak lagi dikirim, agar nilai lama di DB tidak tertimpa.
    expect(payload).not.toHaveProperty('org');
    expect(payload).not.toHaveProperty('funding_detail');
    expect(payload).toMatchObject({
      category_id: 1,
      summary: null,
      about: 'Tentang',
      status_override: null,
      tkt_start: 3,
      tkt_end: 6,
      open_date: '2026-01-01',
      close_date: '2026-03-31',
      goals: ['Satu', 'Dua', 'Tiga'],
      timeline: [
        { label: 'Buka', date: '2026-01-01' },
        { label: 'Tutup', date: '2026-03-31' },
      ],
      apply_url: 'https://contoh.go.id',
      sort_order: 3,
    });
  });

  it('sepanjang tahun → tanggal NULL', () => {
    const payload = toProgramPayload({ ...valid, is_always_open: true });
    expect(payload).toMatchObject({
      is_always_open: true,
      open_date: null,
      close_date: null,
    });
  });

  it('bolak-balik dengan toFormValues tanpa kehilangan data', () => {
    const payload = toProgramPayload(valid);
    const program: Program = {
      ...payload,
      org: null,
      funding_detail: null,
      slug: 'program-uji',
      id: 'x',
      created_at: '2026-01-01T00:00:00Z',
      updated_at: '2026-01-01T00:00:00Z',
    };
    expect(toFormValues(program)).toEqual(valid);
  });
});

describe('skema & ruang lingkup', () => {
  const scheme = {
    name: ' Skema Dasar ',
    tkt_start: '1',
    tkt_end: '3',
    scopes: [
      {
        slug: 'pdp',
        name: 'PDP',
        description: ' Pemula ',
        outputs: '- Satu\n\nDua',
        requirements: '',
      },
      { slug: '', name: 'PDP', description: '', outputs: '', requirements: '1. Syarat' },
    ],
  };

  it('nilai form → kolom schemes: daftar dipecah, slug baru unik, slug lama tetap', () => {
    expect(toProgramPayload({ ...valid, schemes: [scheme] }).schemes).toEqual([
      {
        name: 'Skema Dasar',
        tkt_start: 1,
        tkt_end: 3,
        scopes: [
          {
            slug: 'pdp',
            name: 'PDP',
            description: 'Pemula',
            outputs: ['Satu', 'Dua'],
            requirements: [],
          },
          { slug: 'pdp-2', name: 'PDP', description: '', outputs: [], requirements: ['Syarat'] },
        ],
      },
    ]);
  });

  it('validasi nama dan TKT skema', () => {
    expect(
      issuesOf({
        ...valid,
        schemes: [
          { ...scheme, name: '', tkt_end: '', scopes: [{ ...scheme.scopes[0]!, name: ' ' }] },
        ],
      }),
    ).toEqual({
      'schemes.0.name': 'Nama skema wajib diisi.',
      'schemes.0.tkt_end': 'Isi TKT awal dan akhir, atau kosongkan keduanya.',
      'schemes.0.scopes.0.name': 'Nama ruang lingkup wajib diisi.',
    });
    expect(issuesOf({ ...valid, schemes: [{ ...scheme, tkt_start: '5' }] })).toEqual({
      'schemes.0.tkt_end': 'TKT akhir tidak boleh lebih kecil dari TKT awal.',
    });
  });
});
