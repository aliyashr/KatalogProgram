import { useId } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '../../components/ui/Button';
import { CloseButton } from '../../components/ui/CloseButton';
import { EmptyState } from '../../components/ui/EmptyState';
import { Modal } from '../../components/ui/Modal';
import { Skeleton } from '../../components/ui/Skeleton';
import { formatDaysLeft, getDaysUntilClose } from '../../lib/status';
import type { Category, Program } from '../../lib/supabase';
import { stagger } from '../../lib/motion';
import { useOpenPrograms } from './api';
import { FROM_OPEN_PROGRAMS } from './navState';
import { ProgramPreview } from './ProgramPreview';

interface OpenProgramsModalProps {
  onClose: () => void;
}

/** Sisa hari ≤ angka ini ditandai mendesak. */
const URGENT_DAYS = 7;

/** Lebar kartu: hampir selebar layar di mobile agar kartu berikutnya mengintip. */
const CARD_WIDTH = 'w-[82vw] max-w-[380px] shrink-0 snap-start sm:w-[360px]';

const ROW = 'flex gap-4 overflow-x-auto overscroll-x-contain px-5 py-6 sm:gap-5 sm:px-7';

function DaysLeft({ program }: { program: Program }) {
  const days = getDaysUntilClose(program);
  if (days === null || days > URGENT_DAYS) return null;
  return <span className="text-xs font-medium text-status-closed">{formatDaysLeft(days)}</span>;
}

function ProgramCard({ program, category }: { program: Program; category: Category }) {
  return (
    <article
      aria-labelledby={`open-${program.slug}`}
      className={`${CARD_WIDTH} flex flex-col rounded-2xl border-2 border-gold bg-white p-5 shadow-panel sm:p-6`}
    >
      <p className="mb-1.5 text-xs font-semibold uppercase tracking-wider text-navy-500">
        {category.name}
      </p>
      <ProgramPreview
        program={program}
        titleId={`open-${program.slug}`}
        variant="card"
        statusNote={<DaysLeft program={program} />}
      />
      <div className="mt-auto pt-6">
        <Link
          to={`/program/${program.slug}`}
          state={FROM_OPEN_PROGRAMS}
          aria-label={`Detail ${program.title}`}
          className="flex min-h-11 w-full items-center justify-center rounded-lg bg-gold px-5 py-2.5 font-semibold text-navy-900 transition-colors hover:brightness-95 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy-900"
        >
          Detail
        </Link>
      </div>
    </article>
  );
}

function LoadingCards() {
  return (
    <div role="status" aria-label="Memuat daftar program" className={`${ROW} overflow-hidden`}>
      {[0, 1, 2].map((i) => (
        <div
          key={i}
          className={`${CARD_WIDTH} space-y-4 rounded-2xl border border-neutral-200 bg-white p-5 sm:p-6`}
        >
          <Skeleton className="h-3 w-20 rounded" />
          <Skeleton className="h-6 w-3/4 rounded-lg" />
          <Skeleton className="h-5 w-32 rounded-full" />
          <Skeleton className="h-4 w-full rounded" />
          <Skeleton className="h-4 w-5/6 rounded" />
          <Skeleton className="h-7 w-full rounded-lg" />
          <Skeleton className="h-10 w-full rounded-lg" />
        </div>
      ))}
    </div>
  );
}

/**
 * Popup program yang sedang dibuka: kartu berisi ringkasan tiap program disusun ke samping
 * (gulir horizontal), sehingga pengguna tidak perlu memilih dari daftar dulu.
 */
export function OpenProgramsModal({ onClose }: OpenProgramsModalProps) {
  const titleId = useId();
  const { data, isPending, isError, refetch, isRefetching } = useOpenPrograms();
  const items = data?.flatMap(({ category, programs }) =>
    programs.map((program) => ({ category, program })),
  );

  return (
    <Modal onClose={onClose} labelledBy={titleId} className="max-w-6xl overflow-hidden">
      <header className="flex items-start justify-between gap-4 border-b border-neutral-200 px-5 pb-4 pt-5 sm:px-7 sm:pt-6">
        <div className="pt-0.5">
          <h2 id={titleId} className="text-xl font-bold text-navy-900 sm:text-2xl">
            Pendaftaran sedang dibuka
          </h2>
          {items && items.length > 0 && (
            <p className="mt-1 text-sm text-neutral-500">
              <span className="font-semibold text-navy-900">{items.length} program</span>
              {items.length > 1 && ' · geser ke samping untuk melihat semuanya'}
            </p>
          )}
        </div>
        <CloseButton onClick={onClose} className="-mr-1 shrink-0" />
      </header>

      {isPending ? (
        <LoadingCards />
      ) : isError ? (
        <EmptyState
          role="alert"
          className="px-5"
          title="Gagal memuat daftar program"
          description="Periksa koneksi internet Anda, lalu coba lagi."
          action={
            <Button onClick={() => void refetch()} disabled={isRefetching}>
              {isRefetching ? 'Memuat…' : 'Coba lagi'}
            </Button>
          }
        />
      ) : !items || items.length === 0 ? (
        <EmptyState
          className="px-5"
          title="Belum ada pendaftaran yang dibuka"
          description="Saat ini tidak ada program yang menerima pengajuan. Silakan cek kembali nanti atau lihat program per kategori."
        />
      ) : (
        <ul
          aria-label="Program yang sedang dibuka"
          className={`${ROW} snap-x snap-mandatory scroll-px-5 sm:scroll-px-7`}
        >
          {items.map(({ category, program }, i) => (
            <li key={program.id} className="flex animate-rise" style={stagger(i, 120, 250)}>
              <ProgramCard program={program} category={category} />
            </li>
          ))}
        </ul>
      )}
    </Modal>
  );
}
