import {
  getTktGroupKey,
  getTktGroups,
  getTktLabel,
  hasTkt,
  isInRange,
  LINTAS_TKT,
  TKT_GROUPS,
  TKT_LEVELS,
  type TktInput,
} from '../../lib/tkt';
import { TKT_INACTIVE_CLASS } from './tktStyles';

const LEVELS = TKT_LEVELS;

interface TktScaleProps {
  program: TktInput;
  /**
   * `xs`: bar mini 9 segmen tanpa angka, untuk baris daftar.
   * `lg`: sel besar + label kelompok di bawah kolomnya, untuk halaman detail.
   */
  size?: 'xs' | 'sm' | 'md' | 'lg';
  className?: string;
}

function TktMiniBar({ program, className = '' }: Omit<TktScaleProps, 'size'>) {
  if (!hasTkt(program)) {
    return (
      <span
        aria-hidden="true"
        className={`block h-1.5 border-t-2 border-dashed border-navy-500/60 ${className}`}
      />
    );
  }
  return (
    <span aria-hidden="true" className={`grid grid-cols-9 gap-0.5 ${className}`}>
      {LEVELS.map((n) => (
        <span
          key={n}
          className={`h-1.5 rounded-sm ${isInRange(n, program) ? 'bg-navy-900' : 'bg-neutral-200'}`}
        />
      ))}
    </span>
  );
}

/** Label kelompok, masing-masing selebar 3 kolom sehingga sejajar dengan selnya. */
function GroupLabels({ program }: { program: TktInput }) {
  const touched = getTktGroups(program);
  return (
    <span aria-hidden="true" className="mt-3 grid grid-cols-9 gap-1.5 sm:gap-3 lg:gap-4">
      {TKT_GROUPS.map((g) => {
        const isTouched = touched.some((t) => t.key === g.key);
        return (
          <span
            key={g.key}
            className={`col-span-3 text-center text-xs leading-snug sm:text-sm lg:text-base ${
              isTouched ? 'font-semibold text-navy-900' : 'text-neutral-500'
            }`}
          >
            {g.label}
          </span>
        );
      })}
    </span>
  );
}

function TktScaleLarge({ program, className = '' }: Omit<TktScaleProps, 'size'>) {
  if (!hasTkt(program)) {
    return (
      <span
        className={`flex min-h-12 items-center justify-center rounded-lg border border-dashed border-navy-500 bg-tkt-fundamental px-4 py-2 text-center text-sm font-medium text-navy-700 sm:min-h-14 sm:text-base ${className}`}
      >
        Tidak dibatasi tingkat TKT — terbuka untuk TKT 1 sampai 9
      </span>
    );
  }

  return (
    <span className={`block ${className}`}>
      <span
        role="img"
        aria-label={`${getTktLabel(program)} pada skala TKT 1 sampai 9`}
        className="grid grid-cols-9 gap-1.5 sm:gap-3 lg:gap-4"
      >
        {LEVELS.map((n) => (
          <span
            key={n}
            aria-hidden="true"
            className={`flex h-11 items-center justify-center rounded-lg text-base font-semibold sm:h-14 sm:text-xl lg:text-2xl ${
              isInRange(n, program)
                ? 'bg-navy-900 text-white'
                : TKT_INACTIVE_CLASS[getTktGroupKey(n)]
            }`}
          >
            {n}
          </span>
        ))}
      </span>
      <GroupLabels program={program} />
    </span>
  );
}

/** Skala 9 sel TKT: navy bila dalam rentang program, rona kelompok bila tidak. */
export function TktScale({ program, size = 'sm', className = '' }: TktScaleProps) {
  if (size === 'xs') return <TktMiniBar program={program} className={className} />;
  if (size === 'lg') return <TktScaleLarge program={program} className={className} />;
  const height = size === 'sm' ? 'h-7 text-xs' : 'h-10 text-sm';

  if (!hasTkt(program)) {
    return (
      <span
        className={`flex ${height} items-center justify-center rounded-md border border-dashed border-navy-500 bg-tkt-fundamental font-medium text-navy-700 ${className}`}
      >
        {LINTAS_TKT}
      </span>
    );
  }

  return (
    <span
      role="img"
      aria-label={`${getTktLabel(program)} pada skala TKT 1 sampai 9`}
      className={`grid grid-cols-9 gap-1 sm:gap-1.5 ${className}`}
    >
      {LEVELS.map((n) => (
        <span
          key={n}
          aria-hidden="true"
          className={`flex ${height} items-center justify-center rounded-md font-semibold ${
            isInRange(n, program) ? 'bg-navy-900 text-white' : TKT_INACTIVE_CLASS[getTktGroupKey(n)]
          }`}
        >
          {n}
        </span>
      ))}
    </span>
  );
}
