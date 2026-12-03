import { Link } from 'react-router-dom';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { getProgramStatus, getStatusLabel } from '../../lib/status';
import type { Program } from '../../types/models';
import { getEntryTargetLabel, hasTkt } from '../../lib/tkt';
import { TktScale } from './TktScale';

interface ProgramRowProps {
  program: Program;
}

/** Kartu program untuk peta TKT versi mobile: judul, TKT entry & target, status, skala 1–9 bernomor. */
export function ProgramRow({ program }: ProgramRowProps) {
  return (
    <Link
      to={`/program/${program.slug}`}
      className="block w-full rounded-2xl border border-neutral-200 bg-white p-4 text-left transition-colors hover:border-navy-500 hover:bg-neutral-100"
    >
      <span className="block text-base font-semibold leading-snug text-navy-900">
        {program.title}
      </span>
      {hasTkt(program) && (
        <span className="mt-1 block text-sm font-bold text-navy-900">
          {getEntryTargetLabel(program)}
        </span>
      )}
      <StatusBadge
        status={getProgramStatus(program)}
        label={getStatusLabel(program)}
        variant="soft"
        className="mt-2"
      />
      <TktScale program={program} size="sm" className="mt-3" />
    </Link>
  );
}
