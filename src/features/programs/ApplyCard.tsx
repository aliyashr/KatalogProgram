import type { ReactNode } from 'react';
import { formatDateId, todayInJakarta, type IsoDate } from '../../lib/date';
import {
  getProgramStatus,
  STATUS_TEXT,
  type ProgramStatus,
  type StatusInput,
} from '../../lib/status';
import type { Program } from '../../lib/supabase';
import { CalendarIcon, DownloadIcon, PlusIcon } from './infoIcons';

type ApplyCardProgram = Pick<StatusInput, 'status_override'> &
  Pick<Program, 'open_date' | 'close_date' | 'is_always_open' | 'apply_url' | 'guide_url'>;

interface ApplyCardProps {
  program: ApplyCardProgram;
  /** Untuk test; default hari ini di zona Asia/Jakarta. */
  today?: IsoDate;
  className?: string;
}

const STATUS_COLOR: Record<ProgramStatus, string> = {
  open: 'text-status-open',
  soon: 'text-status-soon',
  closed: 'text-status-closed',
};

const actionBase =
  'flex min-h-12 w-full items-center justify-center gap-2.5 rounded-lg px-5 py-2.5 text-center text-base font-semibold';

/** Tanggal tidak dipecah di tengah saat baris membungkus. */
function D({ iso }: { iso: IsoDate }) {
  return <span className="whitespace-nowrap">{formatDateId(iso)}</span>;
}

function Period({ p }: { p: ApplyCardProgram }) {
  if (p.is_always_open) return <>Sepanjang tahun</>;
  if (p.open_date && p.close_date) {
    return (
      <>
        <D iso={p.open_date} /> – <D iso={p.close_date} />
      </>
    );
  }
  if (p.open_date) {
    return (
      <>
        Mulai <D iso={p.open_date} />
      </>
    );
  }
  if (p.close_date) {
    return (
      <>
        Hingga <D iso={p.close_date} />
      </>
    );
  }
  return <>Belum diumumkan</>;
}

function DisabledAction({ children }: { children: string }) {
  return (
    <button
      type="button"
      disabled
      className={`${actionBase} cursor-not-allowed border border-neutral-200 bg-neutral-100 text-neutral-500`}
    >
      {children}
    </button>
  );
}

function ExternalAction({
  href,
  className,
  children,
}: {
  href: string;
  className: string;
  children: ReactNode;
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={`${actionBase} transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 ${className}`}
    >
      {children}
      <span className="sr-only"> (membuka tab baru)</span>
    </a>
  );
}

function ApplyAction({ program, status }: { program: ApplyCardProgram; status: ProgramStatus }) {
  if (status === 'closed') return <DisabledAction>Pendaftaran ditutup</DisabledAction>;

  if (status === 'soon') {
    return (
      <DisabledAction>
        {program.open_date
          ? `Pendaftaran dibuka ${formatDateId(program.open_date)}`
          : 'Jadwal segera diumumkan'}
      </DisabledAction>
    );
  }

  if (!program.apply_url) return <DisabledAction>Tautan pengajuan belum tersedia</DisabledAction>;

  return (
    <ExternalAction
      href={program.apply_url}
      className="bg-gold text-navy-900 hover:brightness-95 focus-visible:outline-navy-900"
    >
      <PlusIcon />
      Ajukan Proposal
    </ExternalAction>
  );
}

/**
 * Kolom kanan bagian bawah: kartu Jadwal (status saat ini + periode), lalu tombol
 * "Unduh Panduan" (sekunder, garis navy) dan "Ajukan Proposal" (gold, CTA utama, aktif hanya saat Dibuka).
 */
export function ApplyCard({ program, today = todayInJakarta(), className = '' }: ApplyCardProps) {
  const status = getProgramStatus(program, today);

  return (
    <div className={`space-y-5 ${className}`}>
      <section
        aria-labelledby="apply-card-title"
        className="rounded-2xl border border-neutral-200 bg-white p-5 sm:p-6"
      >
        <h2 id="apply-card-title" className="flex items-center gap-3 text-sm text-neutral-500">
          <CalendarIcon />
          Jadwal
        </h2>
        <dl className="mt-3 grid grid-cols-[auto_minmax(0,1fr)] gap-x-5 gap-y-2 pl-8 text-base">
          <dt className="font-semibold text-navy-900">Status saat ini</dt>
          <dd className={`font-semibold ${STATUS_COLOR[status]}`}>
            Pendaftaran {STATUS_TEXT[status].toLowerCase()}
          </dd>
          <dt className="font-semibold text-navy-900">Periode</dt>
          <dd data-testid="apply-period" className="text-navy-900">
            <Period p={program} />
          </dd>
        </dl>
      </section>

      <div className="flex flex-col gap-3">
        {program.guide_url ? (
          <ExternalAction
            href={program.guide_url}
            className="border border-navy-900 bg-white text-navy-900 hover:bg-neutral-100 focus-visible:outline-navy-900"
          >
            <DownloadIcon />
            Unduh Panduan
          </ExternalAction>
        ) : (
          <DisabledAction>Panduan belum tersedia</DisabledAction>
        )}
        <ApplyAction program={program} status={status} />
      </div>
    </div>
  );
}
