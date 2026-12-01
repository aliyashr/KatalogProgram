import { TKT_GROUPS, TKT_LEVELS } from '../../lib/tkt';
import { TKT_MAP_COLUMNS, TKT_NINE_COLUMNS } from './tktStyles';

const TKT_MAP_TITLE = 'Pemetaan Eligibilitas Tingkat Kesiapterapan Teknologi (TKT)';

/**
 * Judul peta + label kelompok + angka 1–9, memakai grid yang sama dengan baris
 * sehingga tiap label kelompok tepat di atas kolom 1–3, 4–6, 7–9.
 */
export function TktHeader({ titleId }: { titleId: string }) {
  return (
    <div className={TKT_MAP_COLUMNS}>
      <div className="hidden md:block" />
      <div>
        <h2
          id={titleId}
          className="text-base font-bold text-navy-900 md:text-center md:text-sm lg:text-base"
        >
          {TKT_MAP_TITLE}
        </h2>
        <div aria-hidden="true" className="hidden md:block">
          <div className={`${TKT_NINE_COLUMNS} mt-3`}>
            {TKT_GROUPS.map((g) => (
              <span
                key={g.key}
                className="col-span-3 text-center text-xs text-neutral-500 lg:text-sm"
              >
                {g.label}
              </span>
            ))}
          </div>
          <div className={`${TKT_NINE_COLUMNS} mt-1`}>
            {TKT_LEVELS.map((n) => (
              <span key={n} className="text-center text-xl font-bold text-navy-900 lg:text-2xl">
                {n}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
