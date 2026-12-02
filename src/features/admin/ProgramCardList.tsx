import { Link } from 'react-router-dom';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { formatDateIdShort, todayInJakarta } from '../../lib/date';
import { getProgramStatus } from '../../lib/status';
import type { Category, Program } from '../../lib/supabase';
import { hasTkt } from '../../lib/tkt';
import { stagger } from '../../lib/motion';
import { adminCardClass } from './formStyles';

interface ProgramCardListProps {
  programs: Program[];
  categories: Category[];
  onDelete: (program: Program) => void;
}

/** `updated_at` (timestamptz) → "12 Mar 2026" menurut tanggal di Jakarta. */
function formatUpdated(timestamp: string): string {
  const date = new Date(timestamp);
  return Number.isNaN(date.getTime()) ? '–' : formatDateIdShort(todayInJakarta(date));
}

const cardButton =
  'inline-flex min-h-9 items-center justify-center rounded-lg px-4 text-sm font-semibold transition-colors';

/**
 * Daftar program admin sebagai kartu: kategori + status, judul, pil TKT navy dengan bar mini
 * (atau peringatan "TKT belum diisi"), lalu kaki kartu berisi tanggal & aksi Edit/Hapus.
 */
export function ProgramCardList({ programs, categories, onDelete }: ProgramCardListProps) {
  const categoryName = (id: number) => categories.find((c) => c.id === id)?.name ?? '–';

  return (
    <ul className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
      {programs.map((p, i) => {
        const titleId = `program-${p.id}-title`;
        return (
          <li key={p.id} className="animate-rise" style={stagger(i, 80)}>
            <article
              aria-labelledby={titleId}
              className={`${adminCardClass} flex h-full flex-col transition-[border-color,transform,box-shadow] duration-300 ease-out hover:-translate-y-1 hover:border-navy-900/30 hover:shadow-lift`}
            >
              <div className="flex flex-1 flex-col p-5">
                <div className="flex items-start justify-between gap-3">
                  <p className="pt-0.5 text-xs font-semibold uppercase tracking-wider text-navy-500">
                    {categoryName(p.category_id)}
                  </p>
                  <span className="flex shrink-0 flex-wrap justify-end gap-1.5">
                    {!p.is_published && (
                      <span className="rounded-full border border-navy-900/20 bg-white px-2.5 py-0.5 text-xs font-medium text-navy-700">
                        Draf
                      </span>
                    )}
                    <StatusBadge status={getProgramStatus(p)} variant="soft" />
                  </span>
                </div>

                <h2
                  id={titleId}
                  className="mt-2 text-base font-semibold leading-snug text-navy-900 lg:text-lg"
                >
                  {p.title}
                </h2>

                {/* Rentang TKT tidak ditampilkan; hanya peringatan bila data lama belum punya TKT. */}
                {!hasTkt(p) && (
                  <div className="pt-4">
                    <span className="inline-flex rounded-full bg-danger-soft px-2.5 py-0.5 text-xs font-semibold text-danger">
                      TKT belum diisi
                    </span>
                  </div>
                )}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-navy-900/10 px-5 py-3">
                <span className="text-xs text-navy-700">
                  Diperbarui {formatUpdated(p.updated_at)}
                </span>
                <span className="flex gap-2">
                  <button
                    type="button"
                    className={`${cardButton} text-danger hover:bg-danger-soft`}
                    onClick={() => onDelete(p)}
                    aria-label={`Hapus ${p.title}`}
                    aria-haspopup="dialog"
                  >
                    Hapus
                  </button>
                  <Link
                    to={`/admin/program/${p.id}`}
                    className={`${cardButton} bg-navy-900 text-white hover:bg-navy-700`}
                    aria-label={`Edit ${p.title}`}
                  >
                    Edit
                  </Link>
                </span>
              </div>
            </article>
          </li>
        );
      })}
    </ul>
  );
}
