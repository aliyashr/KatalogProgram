import type { CSSProperties } from 'react';
import { Link } from 'react-router-dom';
import type { Category } from '../../lib/supabase';

interface CategoryCardProps {
  category: Category;
  /** Jumlah program terbit; undefined saat belum dimuat. */
  programCount?: number;
  /** Untuk jeda animasi masuk bertingkat. */
  style?: CSSProperties;
}

/** Kartu kategori putih dengan border gold; saat disorot/difokus latarnya jadi gold (teks tetap navy). */
export function CategoryCard({ category, programCount, style }: CategoryCardProps) {
  return (
    <Link
      to={`/kategori/${category.slug}`}
      style={style}
      className="flex min-h-[155px] animate-rise flex-col items-center justify-center gap-2 rounded-2xl border-2 border-gold bg-white px-6 py-6 text-center transition-[background-color,transform,box-shadow] duration-300 ease-out hover:-translate-y-1.5 hover:bg-gold hover:shadow-lift focus-visible:bg-gold"
    >
      <h2 className="text-xl font-semibold text-navy-900 lg:text-2xl">{category.name}</h2>
      {programCount !== undefined && (
        <p className="text-sm font-medium text-navy-700">{programCount} program</p>
      )}
    </Link>
  );
}
