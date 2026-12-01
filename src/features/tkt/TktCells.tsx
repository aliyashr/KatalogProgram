import { getTktGroupKey, hasTkt, isInRange, TKT_LEVELS, type TktInput } from '../../lib/tkt';
import { TKT_INACTIVE_CLASS, TKT_NINE_COLUMNS } from './tktStyles';

/** 9 pill TKT: navy-900 bila dalam rentang, rona kelompok bila tidak. */
export function TktCells({ program, className = '' }: { program: TktInput; className?: string }) {
  if (!hasTkt(program)) return null;

  return (
    <span aria-hidden="true" className={`${TKT_NINE_COLUMNS} ${className}`}>
      {TKT_LEVELS.map((n) => (
        <span
          key={n}
          className={`h-11 rounded-full lg:h-12 ${
            isInRange(n, program) ? 'bg-navy-900' : TKT_INACTIVE_CLASS[getTktGroupKey(n)]
          }`}
        />
      ))}
    </span>
  );
}
