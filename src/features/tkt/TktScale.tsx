import {
  getTktLabel,
  hasTkt,
  isInRange,
  LINTAS_TKT,
  TKT_GROUPS,
  type TktGroup,
  type TktInput,
} from '../../lib/tkt';

const LEVELS = [1, 2, 3, 4, 5, 6, 7, 8, 9] as const;

/** Warna sel tidak aktif per kelompok TKT. */
const INACTIVE: Record<TktGroup['key'], string> = {
  fundamental: 'bg-tkt-fundamental text-navy-500',
  terapan: 'bg-tkt-terapan text-status-soon',
  produk: 'bg-tkt-produk text-navy-500',
};

function groupOf(n: number): TktGroup['key'] {
  return TKT_GROUPS.find((g) => n >= g.start && n <= g.end)?.key ?? 'fundamental';
}

interface TktScaleProps {
  program: TktInput;
  /** `xs`: bar mini 9 segmen tanpa angka, untuk baris daftar. */
  size?: 'xs' | 'sm' | 'md';
  className?: string;
}

function TktMiniBar({ program, className = '' }: Omit<TktScaleProps, 'size'>) {
  if (!hasTkt(program)) {
    return (
      <div
        aria-hidden="true"
        className={`h-1.5 border-t-2 border-dashed border-navy-500/60 ${className}`}
      />
    );
  }
  return (
    <div aria-hidden="true" className={`grid grid-cols-9 gap-0.5 ${className}`}>
      {LEVELS.map((n) => (
        <span
          key={n}
          className={`h-1.5 rounded-sm ${isInRange(n, program) ? 'bg-navy-900' : 'bg-neutral-200'}`}
        />
      ))}
    </div>
  );
}

/** Skala 9 sel TKT: navy bila dalam rentang program, rona kelompok bila tidak. */
export function TktScale({ program, size = 'sm', className = '' }: TktScaleProps) {
  if (size === 'xs') return <TktMiniBar program={program} className={className} />;
  const height = size === 'sm' ? 'h-7 text-xs' : 'h-10 text-sm';

  if (!hasTkt(program)) {
    return (
      <div
        className={`flex ${height} items-center justify-center rounded-md border border-dashed border-navy-500 bg-tkt-fundamental font-medium text-navy-700 ${className}`}
      >
        {LINTAS_TKT}
      </div>
    );
  }

  return (
    <div
      role="img"
      aria-label={`${getTktLabel(program)} pada skala TKT 1 sampai 9`}
      className={`grid grid-cols-9 gap-1 sm:gap-1.5 ${className}`}
    >
      {LEVELS.map((n) => (
        <span
          key={n}
          aria-hidden="true"
          className={`flex ${height} items-center justify-center rounded-md font-semibold ${
            isInRange(n, program) ? 'bg-navy-900 text-white' : INACTIVE[groupOf(n)]
          }`}
        >
          {n}
        </span>
      ))}
    </div>
  );
}
