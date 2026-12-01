import { useId } from 'react';
import { Button } from '../../components/ui/Button';
import { CloseButton } from '../../components/ui/CloseButton';
import { EmptyState } from '../../components/ui/EmptyState';
import { Modal } from '../../components/ui/Modal';
import { Skeleton } from '../../components/ui/Skeleton';
import { formatDaysLeft, getClosingLabel, getDaysUntilClose } from '../../lib/status';
import type { Program } from '../../lib/supabase';
import { getTktLabel } from '../../lib/tkt';
import { TktScale } from '../tkt/TktScale';
import { useOpenPrograms } from './api';

interface OpenProgramsModalProps {
  onClose: () => void;
  onSelect: (slug: string) => void;
}

/** Sisa hari ≤ angka ini ditandai mendesak. */
const URGENT_DAYS = 7;

/** Kolom: nama | TKT | penutupan. Di mobile nama di baris pertama. */
const ROW_GRID =
  'grid grid-cols-[5.5rem_minmax(0,1fr)] items-center gap-x-4 gap-y-2 sm:grid-cols-[minmax(0,1fr)_6.5rem_9.5rem] sm:gap-x-6';

function ClosingCell({ program }: { program: Program }) {
  const days = getDaysUntilClose(program);
  if (program.is_always_open) {
    return <span className="text-sm font-medium text-status-open">Sepanjang tahun</span>;
  }
  const urgent = days !== null && days <= URGENT_DAYS;
  return (
    <span className="flex flex-col text-sm leading-tight">
      <span className="text-navy-900">{getClosingLabel(program)}</span>
      {days !== null && (
        <span className={urgent ? 'font-medium text-status-closed' : 'text-neutral-500'}>
          {formatDaysLeft(days)}
        </span>
      )}
    </span>
  );
}

function ProgramRow({ program, onSelect }: { program: Program; onSelect: (slug: string) => void }) {
  return (
    <button
      type="button"
      onClick={() => onSelect(program.slug)}
      className={`${ROW_GRID} group w-full px-5 py-3.5 text-left transition-colors hover:bg-neutral-100 focus-visible:bg-neutral-100 sm:px-7`}
    >
      <span className="col-span-2 font-medium leading-snug text-navy-900 sm:col-span-1">
        {program.title}
      </span>
      <span className="flex flex-col gap-1.5">
        <span className="text-xs font-semibold text-navy-700">{getTktLabel(program)}</span>
        <TktScale program={program} size="xs" className="w-[5.5rem]" />
      </span>
      <ClosingCell program={program} />
    </button>
  );
}

function LoadingRows() {
  return (
    <div role="status" aria-label="Memuat daftar program" className="space-y-5 px-5 py-5 sm:px-7">
      {[0, 1].map((g) => (
        <div key={g} className="space-y-3">
          <Skeleton className="h-4 w-28 rounded" />
          {[0, 1].map((r) => (
            <Skeleton key={r} className="h-10 w-full rounded-lg" />
          ))}
        </div>
      ))}
    </div>
  );
}

/** Popup daftar program yang sedang dibuka, dikelompokkan per kategori. */
export function OpenProgramsModal({ onClose, onSelect }: OpenProgramsModalProps) {
  const titleId = useId();
  const { data, isPending, isError, refetch, isRefetching } = useOpenPrograms();

  return (
    <Modal onClose={onClose} labelledBy={titleId} className="max-w-3xl overflow-hidden">
      <header className="flex items-start justify-between gap-4 border-b border-neutral-200 px-5 pb-4 pt-5 sm:px-7 sm:pt-6">
        <h2 id={titleId} className="pt-0.5 text-xl font-bold text-navy-900 sm:text-2xl">
          Pendaftaran sedang dibuka
        </h2>
        <CloseButton onClick={onClose} className="-mr-1 shrink-0" />
      </header>

      {isPending ? (
        <LoadingRows />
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
      ) : data.length === 0 ? (
        <EmptyState
          className="px-5"
          title="Belum ada pendaftaran yang dibuka"
          description="Saat ini tidak ada program yang menerima pengajuan. Silakan cek kembali nanti atau lihat program per kategori."
        />
      ) : (
        <div className="pb-2">
          {data.map(({ category, programs }) => (
            <section key={category.id} aria-labelledby={`${titleId}-${category.slug}`}>
              <h3
                id={`${titleId}-${category.slug}`}
                className="border-b border-neutral-200 bg-neutral-100 px-5 py-2 text-sm font-semibold text-navy-900 sm:px-7"
              >
                {category.name}
              </h3>
              <ul className="divide-y divide-neutral-200">
                {programs.map((p) => (
                  <li key={p.id}>
                    <ProgramRow program={p} onSelect={onSelect} />
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      )}
    </Modal>
  );
}
