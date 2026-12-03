import type { Program } from '../../types/models';

function normalize(s: string): string {
  return s.normalize('NFKD').replace(/\p{M}/gu, '').toLowerCase();
}

/** Filter kategori (id) + pencarian judul/slug, tanpa membedakan huruf besar & aksen. */
export function filterPrograms(programs: Program[], categoryId: string, query: string): Program[] {
  const q = normalize(query.trim());
  return programs.filter(
    (p) =>
      (categoryId === '' || String(p.category_id) === categoryId) &&
      (q === '' || normalize(p.title).includes(q) || p.slug.includes(q)),
  );
}
