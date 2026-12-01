import {
  getTktGroupKey,
  getTktLabel,
  hasTkt,
  isInRange,
  LINTAS_TKT,
  TKT_LEVELS,
  type TktInput,
} from '../../lib/tkt';
import { TKT_INACTIVE_CLASS } from './tktStyles';

const LEVELS = TKT_LEVELS;

interface TktScaleProps {
  program: TktInput;
  /** `xs`: bar mini 9 segmen tanpa angka, untuk baris daftar. */
  size?: 'xs' | 'sm' | 'md';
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

/** Skala 9 sel TKT: navy bila dalam rentang program, rona kelompok bila tidak. */
export function TktScale({ program, size = 'sm', className = '' }: TktScaleProps) {
  if (size === 'xs') return <TktMiniBar program={program} className={className} />;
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
