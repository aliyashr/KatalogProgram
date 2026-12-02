import type { Category, Program } from '../../lib/supabase';
import { groupOpenPrograms } from './api';

vi.mock('../../lib/supabase', () => ({ supabase: {} }));

const cat = (id: number, slug: string, sort_order: number): Category => ({
  id,
  slug,
  name: slug,
  description: null,
  sort_order,
});

let seq = 0;
const prog = (over: Partial<Program>): Program => ({
  id: `id-${++seq}`,
  slug: `p-${seq}`,
  title: `Program ${seq}`,
  category_id: 1,
  summary: null,
  about: null,
  goals: [],
  requirements: [],
  outputs: [],
  org: null,
  unit: null,
  funding_source: null,
  funding_detail: null,
  duration: null,
  channel: null,
  tkt_start: null,
  tkt_end: null,
  open_date: '2026-01-01',
  close_date: '2026-12-31',
  is_always_open: false,
  status_override: null,
  apply_url: null,
  guide_url: null,
  timeline: [],
  schemes: [],
  is_published: true,
  sort_order: 0,
  created_at: '2026-01-01T00:00:00Z',
  updated_at: '2026-01-01T00:00:00Z',
  ...over,
});

describe('groupOpenPrograms', () => {
  const today = '2026-12-01';
  const categories = [cat(2, 'riset-hilir', 2), cat(1, 'riset-hulu', 1), cat(3, 'pengabdian', 3)];

  it('hanya status Dibuka, dikelompokkan per kategori, urut close_date terdekat', () => {
    const programs = [
      prog({ title: 'Akhir', category_id: 1, close_date: '2026-12-31' }),
      prog({ title: 'Sepanjang tahun', category_id: 1, is_always_open: true }),
      prog({ title: 'Terdekat', category_id: 1, close_date: '2026-12-05' }),
      prog({ title: 'Tanpa tutup', category_id: 1, close_date: null }),
      prog({ title: 'Hilir', category_id: 2, close_date: '2026-12-01' }),
      prog({ title: 'Ditutup', category_id: 3, close_date: '2026-11-30' }),
      prog({ title: 'Akan dibuka', category_id: 3, open_date: '2027-01-06', close_date: null }),
      prog({ title: 'Draft', category_id: 2, is_published: false }),
    ];

    const groups = groupOpenPrograms(categories, programs, today);

    expect(groups.map((g) => g.category.slug)).toEqual(['riset-hulu', 'riset-hilir']);
    expect(groups[0]?.programs.map((p) => p.title)).toEqual([
      'Terdekat',
      'Akhir',
      'Sepanjang tahun',
      'Tanpa tutup',
    ]);
    expect(groups[1]?.programs.map((p) => p.title)).toEqual(['Hilir']);
  });

  it('mengembalikan array kosong bila tidak ada yang dibuka', () => {
    expect(groupOpenPrograms(categories, [prog({ close_date: '2026-01-31' })], today)).toEqual([]);
  });
});
