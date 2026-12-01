import { formatDateId, todayInJakarta, type IsoDate } from '../../lib/date';
import { getProgramStatus } from '../../lib/status';
import type { Program } from '../../lib/supabase';

type ApplyCardProgram = Pick<
  Program,
  'open_date' | 'close_date' | 'is_always_open' | 'apply_url' | 'guide_url'
>;

interface ApplyCardProps {
  program: ApplyCardProgram;
  /** Untuk test; default hari ini di zona Asia/Jakarta. */
  today?: IsoDate;
  className?: string;
}

const actionBase =
  'flex min-h-12 w-full items-center justify-center rounded-lg px-5 py-2.5 text-center text-base font-semibold';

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
      className={`${actionBase} cursor-not-allowed border border-white/25 bg-white/10 text-white/85`}
    >
      {children}
    </button>
  );
}

function PrimaryAction({ program, today }: { program: ApplyCardProgram; today: IsoDate }) {
  const status = getProgramStatus(program, today);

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
    <a
      href={program.apply_url}
      target="_blank"
      rel="noopener noreferrer"
      className={`${actionBase} bg-gold text-navy-900 transition-colors hover:brightness-95 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold`}
    >
      + Buat Pengajuan
      <span className="sr-only"> (membuka tab baru)</span>
    </a>
  );
}

/** Kartu aksi navy: periode pendaftaran, tombol pengajuan sesuai status, lalu tombol unduh panduan (nonaktif bila belum ada). */
export function ApplyCard({ program, today = todayInJakarta(), className = '' }: ApplyCardProps) {
  return (
    <section
      aria-labelledby="apply-card-title"
      className={`rounded-2xl bg-navy-900 p-6 text-white sm:p-7 ${className}`}
    >
      <h2 id="apply-card-title" className="text-sm text-white/80 sm:text-base">
        Periode Pendaftaran
      </h2>
      <p data-testid="apply-period" className="mt-1 text-xl font-bold leading-snug sm:text-2xl">
        <Period p={program} />
      </p>

      <div className="mt-6 flex flex-col gap-3">
        <PrimaryAction program={program} today={today} />
        {program.guide_url ? (
          <a
            href={program.guide_url}
            target="_blank"
            rel="noopener noreferrer"
            className={`${actionBase} border border-white text-white transition-colors hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white`}
          >
            Unduh Panduan
            <span className="sr-only"> (membuka tab baru)</span>
          </a>
        ) : (
          <DisabledAction>Panduan belum tersedia</DisabledAction>
        )}
      </div>
    </section>
  );
}
