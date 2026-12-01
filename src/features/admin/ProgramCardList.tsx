import { Link } from 'react-router-dom';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { formatDateIdShort, todayInJakarta } from '../../lib/date';
import { getProgramStatus } from '../../lib/status';
import type { Category, Program } from '../../lib/supabase';
import { getTktLabel, hasTkt } from '../../lib/tkt';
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
  'inline-flex min-h-9 items-center justify-center rounded-lg border px-4 text-sm font-semibold transition-colors';

/** Daftar program admin sebagai kartu ringkas: status, judul, kategori & TKT, lalu Edit/Hapus. */
export function ProgramCardList({ programs, categories, onDelete }: ProgramCardListProps) {
  const categoryName = (id: number) => categories.find((c) => c.id === id)?.name ?? '–';

  return (
    <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {programs.map((p) => {
        const titleId = `program-${p.id}-title`;
        return (
          <li key={p.id}>
            <article
              aria-labelledby={titleId}
              className={`${adminCardClass} flex h-full flex-col p-5`}
            >
              <div className="flex flex-wrap items-center gap-2">
                <StatusBadge status={getProgramStatus(p)} variant="soft" />
                {!p.is_published && (
                  <span className="rounded-full border border-neutral-300 px-2.5 py-0.5 text-xs font-medium text-neutral-500">
                    Draf
                  </span>
                )}
              </div>

              <h2 id={titleId} className="mt-3 text-base font-semibold leading-snug text-navy-900">
                {p.title}
              </h2>

              <p className="mt-2 flex-1 text-sm text-navy-700">
                {categoryName(p.category_id)}
                <span aria-hidden="true"> · </span>
                <span className="sr-only">, </span>
                {hasTkt(p) ? (
                  getTktLabel(p)
                ) : (
                  <span className="font-medium text-danger">TKT belum diisi</span>
                )}
              </p>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                <span className="text-xs text-neutral-500">
                  Diperbarui {formatUpdated(p.updated_at)}
                </span>
                <span className="flex gap-2">
                  <Link
                    to={`/admin/program/${p.id}`}
                    className={`${cardButton} border-navy-900 bg-navy-900 text-white hover:bg-navy-700`}
                    aria-label={`Edit ${p.title}`}
                  >
                    Edit
                  </Link>
                  <button
                    type="button"
                    className={`${cardButton} border-neutral-200 bg-white text-danger hover:bg-danger-soft`}
                    onClick={() => onDelete(p)}
                    aria-label={`Hapus ${p.title}`}
                    aria-haspopup="dialog"
                  >
                    Hapus
                  </button>
                </span>
              </div>
            </article>
          </li>
        );
      })}
    </ul>
  );
}
