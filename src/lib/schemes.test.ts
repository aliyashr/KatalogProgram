import { assignScopeSlugs, findScope, parseSchemes } from './schemes';

describe('parseSchemes', () => {
  it('membuang entri rusak dan merapikan teks', () => {
    const parsed = parseSchemes([
      null,
      'x',
      { name: '  ' },
      {
        name: ' Skema Dasar ',
        tkt_start: 1,
        tkt_end: 3,
        scopes: [
          { slug: 'pdp', name: ' PDP ', outputs: [' A ', '', 3], requirements: 'bukan array' },
          { slug: '', name: 'Tanpa slug' },
          { slug: 'x', name: '' },
        ],
      },
      { name: 'TKT salah', tkt_start: 5, tkt_end: 2 },
    ]);
    expect(parsed).toEqual([
      {
        name: 'Skema Dasar',
        tkt_start: 1,
        tkt_end: 3,
        scopes: [{ slug: 'pdp', name: 'PDP', description: '', outputs: ['A'], requirements: [] }],
      },
      { name: 'TKT salah', tkt_start: null, tkt_end: null, scopes: [] },
    ]);
    expect(parseSchemes({})).toEqual([]);
  });

  it('findScope mencari di semua skema', () => {
    const schemes = parseSchemes([
      { name: 'A', scopes: [{ slug: 'satu', name: 'Satu' }] },
      { name: 'B', scopes: [{ slug: 'dua', name: 'Dua' }] },
    ]);
    expect(findScope(schemes, 'dua')?.scheme.name).toBe('B');
    expect(findScope(schemes, 'tiga')).toBeNull();
  });
});

describe('assignScopeSlugs', () => {
  it('mempertahankan slug lama dan membuat slug unik untuk yang baru', () => {
    expect(
      assignScopeSlugs([
        {
          scopes: [
            { slug: 'pdp', name: 'PDP' },
            { slug: '', name: 'PDP' },
          ],
        },
        {
          scopes: [
            { slug: '', name: 'Penelitian Dosen Pemula' },
            { slug: '', name: '!!!' },
          ],
        },
      ]),
    ).toEqual([
      ['pdp', 'pdp-2'],
      ['penelitian-dosen-pemula', 'ruang-lingkup'],
    ]);
  });
});
