import { Link } from 'react-router-dom';
import type { Category } from '../../lib/supabase';

interface CategoryCardProps {
  category: Category;
  /** Jumlah program terbit; undefined saat belum dimuat. */
  programCount?: number;
}

/** Kartu kategori navy; saat disorot/difokus sedikit lebih terang (navy-700). */
export function CategoryCard({ category, programCount }: CategoryCardProps) {
  return (
    <Link
      to={`/kategori/${category.slug}`}
      className="flex min-h-[155px] flex-col items-center justify-center gap-2 rounded-2xl bg-navy-900 px-6 py-6 text-center transition-colors hover:bg-navy-700 focus-visible:bg-navy-700"
    >
      <h2 className="text-xl font-semibold text-white lg:text-2xl">{category.name}</h2>
      {programCount !== undefined && (
        <p className="text-sm font-medium text-gold">{programCount} program</p>
      )}
    </Link>
  );
}
