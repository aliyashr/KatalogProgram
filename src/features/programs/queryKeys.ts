/**
 * Query key react-query untuk data kategori & program. Dipisah dari `api.ts`
 * agar fitur lain (admin) bisa memakainya tanpa ikut memuat hooks fetching.
 */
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
