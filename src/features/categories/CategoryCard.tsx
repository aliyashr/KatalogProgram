import { Link } from 'react-router-dom';
import type { Category } from '../../lib/supabase';

interface CategoryCardProps {
  category: Category;
  /** Jumlah program terbit; undefined saat belum dimuat. */
  programCount?: number;
}

export function CategoryCard({ category, programCount }: CategoryCardProps) {
  return (
    <Link
      to={`/kategori/${category.slug}`}
      className="group flex min-h-[155px] flex-col items-center justify-center gap-2 rounded-2xl border border-neutral-200 bg-white px-6 py-6 text-center transition-colors hover:border-navy-900 hover:bg-navy-900 focus-visible:border-navy-900 focus-visible:bg-navy-900"
    >
      <h2 className="text-xl font-semibold text-navy-900 group-hover:text-white group-focus-visible:text-white lg:text-2xl">
        {category.name}
      </h2>
      {category.description && (
        <p className="line-clamp-3 text-sm text-neutral-500 group-hover:text-white/85 group-focus-visible:text-white/85">
          {category.description}
        </p>
      )}
      {programCount !== undefined && (
        <p className="text-sm font-medium text-navy-700 group-hover:text-gold group-focus-visible:text-gold">
          {programCount} program
        </p>
      )}
    </Link>
  );
}
