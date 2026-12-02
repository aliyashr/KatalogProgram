import { StatusBadge } from '../../components/ui/StatusBadge';
import { getProgramStatus, getStatusLabel } from '../../lib/status';
import type { Program } from '../../lib/supabase';
import { getStageLabel, getTktLabel } from '../../lib/tkt';
import { TktScale } from '../tkt/TktScale';

interface ProgramPreviewProps {
  program: Program;
  titleId?: string;
  descId?: string;
}

const s = {
  title: 'text-xl font-bold leading-tight text-navy-900 sm:text-2xl lg:text-3xl',
  summary: 'mt-3 text-sm leading-relaxed text-neutral-500 sm:text-base lg:text-lg',
  tkt: 'rounded-full bg-navy-900 px-3 py-0.5 text-sm font-semibold text-white',
  stage: 'text-xs text-neutral-500 sm:text-sm lg:text-base',
  goalsTitle: 'text-sm font-bold text-navy-900 lg:text-base',
  goals: 'text-sm lg:text-base',
};

/** Isi ringkas program (Group 21): judul, status, deskripsi, TKT, tujuan. */
export function ProgramPreview({ program, titleId, descId }: ProgramPreviewProps) {
  const goals = program.goals.filter((g) => g.trim());

  return (
    <>
      <h2 id={titleId} className={s.title}>
        {program.title}
      </h2>
      <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1">
        <StatusBadge
          status={getProgramStatus(program)}
          label={getStatusLabel(program)}
          variant="soft"
        />
      </div>
      {program.summary && (
        <p id={descId} className={s.summary}>
          {program.summary}
        </p>
      )}

      <div className="mt-5 flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
        <p className={s.tkt}>{getTktLabel(program)}</p>
        <p className={s.stage}>{getStageLabel(program)}</p>
      </div>
      <TktScale program={program} size="md" className="mt-2" />

      {goals.length > 0 && (
        <div className="mt-6">
          <h3 className={s.goalsTitle}>Tujuan</h3>
          <ul
            className={`mt-2 list-disc space-y-1 pl-5 text-navy-700 marker:text-navy-500 ${s.goals}`}
          >
            {goals.map((goal) => (
              <li key={goal}>{goal}</li>
            ))}
          </ul>
        </div>
      )}
    </>
  );
}
