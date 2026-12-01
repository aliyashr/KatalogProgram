import { getProgramStatus, getStatusLabel, type ProgramStatus } from '../../lib/status';
import type { Program } from '../../lib/supabase';
import { getStageLabel, getTktLabel, hasTkt } from '../../lib/tkt';
import { TktCells } from './TktCells';
import { TKT_MAP_COLUMNS } from './tktStyles';
import { TktScale } from './TktScale';

const RIBBON: Record<ProgramStatus, string> = {
  open: 'bg-status-open',
  soon: 'bg-status-soon',
  closed: 'bg-status-closed',
};

interface ProgramRowProps {
  program: Program;
  onSelect: (slug: string) => void;
}

/**
 * Satu baris peta TKT sebagai satu <button>: kartu nama + pita status, lalu 9 pill TKT
 * (desktop) atau skala TKT di bawah kartu (mobile).
 */
export function ProgramRow({ program, onSelect }: ProgramRowProps) {
  const status = getProgramStatus(program);

  return (
    <button
      type="button"
      aria-haspopup="dialog"
      onClick={() => onSelect(program.slug)}
      className={`${TKT_MAP_COLUMNS} group block w-full rounded-2xl text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-navy-900 md:grid-rows-[auto_auto]`}
    >
      <span className="relative z-10 flex min-h-16 items-center rounded-2xl border border-neutral-200 bg-white px-5 py-3 text-base font-semibold leading-snug text-navy-900 transition-colors group-hover:border-navy-500 group-hover:bg-neutral-100 md:col-start-1 md:row-start-1 lg:text-lg">
        {program.title}
      </span>
      <span
        className={`-mt-4 block rounded-b-2xl px-5 pb-1.5 pt-5 text-sm font-semibold text-white md:col-start-1 md:row-start-2 ${RIBBON[status]}`}
      >
        {getStatusLabel(program)}
      </span>

      <span className="sr-only">, {getTktLabel(program)}</span>

      {/* Desktop: 9 pill sejajar dengan header. */}
      <span className="hidden md:col-start-2 md:row-start-1 md:block md:self-center">
        <TktCells program={program} />
      </span>

      {/* Mobile: label TKT + skala bernomor di bawah kartu (tanpa TKT: cukup bar "Lintas TKT"). */}
      <span aria-hidden="true" className="mt-3 block px-1 md:hidden">
        {hasTkt(program) && (
          <span className="mb-1.5 flex flex-wrap items-baseline justify-between gap-x-3 text-xs">
            <span className="font-bold text-navy-900">{getTktLabel(program)}</span>
            <span className="text-neutral-500">{getStageLabel(program)}</span>
          </span>
        )}
        <TktScale program={program} size="sm" />
      </span>
    </button>
  );
}
