import { TktCheck } from './TktCells';

const TKT_MAP_TITLE = 'Pemetaan Eligibilitas Tingkat Kesiapterapan Teknologi (TKT)';

/** Judul peta + keterangan arti sel bercentang serta label Entry/Target. */
export function TktHeader({ titleId }: { titleId: string }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
      <h2 id={titleId} className="text-base font-bold text-navy-900 lg:text-lg">
        {TKT_MAP_TITLE}
      </h2>
      <p className="flex items-center gap-2 text-sm text-neutral-500">
        <span className="inline-flex h-8 w-10 items-center justify-center rounded-md bg-tkt-range">
          <TktCheck tone="mid" className="h-5 w-5 [&>svg]:h-3 [&>svg]:w-3" />
        </span>
        TKT yang dapat diajukan
        <span className="text-neutral-300" aria-hidden="true">
          |
        </span>
        <span>
          <b className="font-semibold text-tkt-entry">Entry</b> TKT awal,{' '}
          <b className="font-semibold text-navy-900">Target</b> TKT akhir yang dituju
        </span>
      </p>
    </div>
  );
}
