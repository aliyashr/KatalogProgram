import { TKT_GROUPS, getStageLabel, getTktLabel, isInRange, type TktInput } from './tkt';

const range = (tkt_start: number | null, tkt_end: number | null): TktInput => ({
  tkt_start,
  tkt_end,
});

describe('TKT_GROUPS', () => {
  it('mencakup TKT 1–9 tanpa celah atau tumpang tindih', () => {
    const levels = TKT_GROUPS.flatMap((g) =>
      Array.from({ length: g.end - g.start + 1 }, (_, i) => g.start + i),
    );
    expect(levels).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9]);
    expect(TKT_GROUPS.map((g) => g.label)).toEqual([
      'Riset Fundamental',
      'Riset Terapan',
      'Pengembangan Produk',
    ]);
  });
});

describe('isInRange', () => {
  it('inklusif di batas awal dan akhir', () => {
    const p = range(3, 6);
    expect(isInRange(2, p)).toBe(false);
    expect(isInRange(3, p)).toBe(true);
    expect(isInRange(5, p)).toBe(true);
    expect(isInRange(6, p)).toBe(true);
    expect(isInRange(7, p)).toBe(false);
  });

  it('program tanpa TKT tidak pernah dalam rentang', () => {
    const p = range(null, null);
    for (let n = 1; n <= 9; n++) expect(isInRange(n, p)).toBe(false);
  });
});

describe('getTktLabel', () => {
  it('rentang memakai en dash', () => {
    expect(getTktLabel(range(3, 6))).toBe('TKT 3–6');
  });

  it('satu level', () => {
    expect(getTktLabel(range(4, 4))).toBe('TKT 4');
  });

  it('TKT belum diisi (data lama) → string kosong, tidak pernah "Lintas TKT"', () => {
    expect(getTktLabel(range(null, null))).toBe('');
  });
});

describe('getStageLabel', () => {
  it('satu grup', () => {
    expect(getStageLabel(range(4, 6))).toBe('Riset Terapan');
    expect(getStageLabel(range(1, 1))).toBe('Riset Fundamental');
  });

  it('dua grup', () => {
    expect(getStageLabel(range(2, 5))).toBe('Riset Fundamental → Riset Terapan');
    expect(getStageLabel(range(3, 4))).toBe('Riset Fundamental → Riset Terapan');
  });

  it('seluruh TKT 1–9', () => {
    expect(getStageLabel(range(1, 9))).toBe('Riset Fundamental → Pengembangan Produk');
  });

  it('TKT belum diisi (data lama) → string kosong', () => {
    expect(getStageLabel(range(null, null))).toBe('');
  });
});
