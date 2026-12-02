import { useId } from 'react';
import { TKT_GROUP_SUMMARY, TKT_GROUPS, TKT_LEVEL_DESCRIPTION, TKT_LEVELS } from '../../lib/tkt';

/**
 * Penjelasan singkat TKT di beranda: satu kalimat pengantar, lalu tiga kelompok
 * (Fundamental / Terapan / Produk) dengan arti tiap level 1–9.
 */
export function TktExplainer({ className = '' }: { className?: string }) {
  const titleId = useId();

  return (
    <section
      aria-labelledby={titleId}
      className={`rounded-2xl border border-neutral-200 bg-white p-5 shadow-panel sm:p-8 lg:p-10 ${className}`}
    >
      <div>
        <h2 id={titleId} className="text-xl font-bold text-navy-900 sm:text-2xl">
          Apa itu TKT?
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-navy-700 sm:text-base">
          Tingkat Kesiapterapan Teknologi (TKT) mengukur seberapa siap hasil riset untuk diterapkan,
          dari TKT 1 (prinsip dasar) sampai TKT 9 (terbukti dipakai). Setiap program pendanaan
          menerima riset pada rentang TKT tertentu.
        </p>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3 lg:mt-8 lg:gap-6">
        {TKT_GROUPS.map((g) => (
          <section
            key={g.key}
            aria-labelledby={`${titleId}-${g.key}`}
            className="rounded-xl bg-gold-soft p-4 sm:p-5"
          >
            <span className="inline-flex rounded-full bg-navy-900 px-3 py-0.5 text-xs font-semibold tracking-wider text-white">
              TKT {g.start}–{g.end}
            </span>
            <h3 id={`${titleId}-${g.key}`} className="mt-3 text-lg font-bold text-navy-900">
              {g.label}
            </h3>
            <p className="mt-1 text-sm text-navy-700">{TKT_GROUP_SUMMARY[g.key]}</p>

            <ol className="mt-4 space-y-2.5">
              {TKT_LEVELS.filter((n) => n >= g.start && n <= g.end).map((n) => (
                <li key={n} className="flex items-baseline gap-3">
                  <span className="w-4 shrink-0 text-base font-bold tabular-nums text-navy-900">
                    <span className="sr-only">TKT </span>
                    {n}
                  </span>
                  <span className="text-sm leading-snug text-navy-900">
                    {TKT_LEVEL_DESCRIPTION[n]}
                  </span>
                </li>
              ))}
            </ol>
          </section>
        ))}
      </div>
    </section>
  );
}
