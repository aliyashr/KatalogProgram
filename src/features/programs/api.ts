import { useQuery } from '@tanstack/react-query';
import { todayInJakarta, type IsoDate } from '../../lib/date';
import { getProgramStatus } from '../../lib/status';
import { supabase, type Category, type Program } from '../../lib/supabase';

export const categoryKeys = {
  all: ['categories'] as const,
  detail: (slug: string) => ['categories', slug] as const,
};

export const programKeys = {
  all: ['programs'] as const,
  byCategory: (slug: string) => ['programs', 'category', slug] as const,
  detail: (slug: string) => ['programs', 'detail', slug] as const,
  open: ['programs', 'open'] as const,
  published: ['programs', 'published'] as const,
};

export type OpenProgramGroup = { category: Category; programs: Program[] };

async function fetchCategories(): Promise<Category[]> {
  const { data, error } = await supabase.from('categories').select('*').order('sort_order');
  if (error) throw error;
  return data;
}

async function fetchPublishedPrograms(): Promise<Program[]> {
  const { data, error } = await supabase
    .from('programs')
    .select('*')
    .eq('is_published', true)
    .order('sort_order');
  if (error) throw error;
  return data;
}

export function useCategories() {
  return useQuery({ queryKey: categoryKeys.all, queryFn: fetchCategories });
}

export function useCategory(slug: string | undefined) {
  return useQuery({
    queryKey: categoryKeys.detail(slug ?? ''),
    enabled: !!slug,
    queryFn: async (): Promise<Category | null> => {
      const { data, error } = await supabase
        .from('categories')
        .select('*')
        .eq('slug', slug ?? '')
        .maybeSingle();
      if (error) throw error;
      return data;
    },
  });
}

/** Jumlah program terbit per `category_id`. */
export function countByCategory(programs: Pick<Program, 'category_id'>[]): Record<number, number> {
  const counts: Record<number, number> = {};
  for (const p of programs) counts[p.category_id] = (counts[p.category_id] ?? 0) + 1;
  return counts;
}

export function useProgramCountByCategory() {
  return useQuery({
    queryKey: programKeys.published,
    queryFn: fetchPublishedPrograms,
    select: countByCategory,
  });
}

export function useProgramsByCategory(slug: string | undefined) {
  return useQuery({
    queryKey: programKeys.byCategory(slug ?? ''),
    enabled: !!slug,
    queryFn: async (): Promise<Program[]> => {
      const { data, error } = await supabase
        .from('programs')
        .select('*, categories!inner(slug)')
        .eq('categories.slug', slug ?? '')
        .eq('is_published', true)
        .order('sort_order');
      if (error) throw error;
      return data.map((row) => {
        const program: Program & { categories?: unknown } = { ...row };
        delete program.categories;
        return program;
      });
    },
  });
}

export function useProgram(slug: string | undefined) {
  return useQuery({
    queryKey: programKeys.detail(slug ?? ''),
    enabled: !!slug,
    queryFn: async (): Promise<Program | null> => {
      const { data, error } = await supabase
        .from('programs')
        .select('*')
        .eq('slug', slug ?? '')
        .eq('is_published', true)
        .maybeSingle();
      if (error) throw error;
      return data;
    },
  });
}

function compareByCloseDate(a: Program, b: Program): number {
  // Tanpa close_date (termasuk sepanjang tahun) ditaruh di akhir.
  const ac = a.is_always_open ? null : a.close_date;
  const bc = b.is_always_open ? null : b.close_date;
  if (ac !== bc) {
    if (ac === null) return 1;
    if (bc === null) return -1;
    return ac < bc ? -1 : 1;
  }
  return a.sort_order - b.sort_order || a.title.localeCompare(b.title, 'id');
}

/**
 * Program berstatus Dibuka, dikelompokkan per kategori (urut sort_order kategori),
 * di dalam grup diurutkan berdasarkan close_date terdekat. Grup kosong dibuang.
 */
export function groupOpenPrograms(
  categories: Category[],
  programs: Program[],
  today: IsoDate = todayInJakarta(),
): OpenProgramGroup[] {
  const open = programs.filter((p) => p.is_published && getProgramStatus(p, today) === 'open');
  return [...categories]
    .sort((a, b) => a.sort_order - b.sort_order)
    .map((category) => ({
      category,
      programs: open.filter((p) => p.category_id === category.id).sort(compareByCloseDate),
    }))
    .filter((g) => g.programs.length > 0);
}

export function useOpenPrograms() {
  return useQuery({
    queryKey: programKeys.open,
    queryFn: async (): Promise<OpenProgramGroup[]> => {
      const [categories, programs] = await Promise.all([
        fetchCategories(),
        fetchPublishedPrograms(),
      ]);
      return groupOpenPrograms(categories, programs);
    },
  });
}
