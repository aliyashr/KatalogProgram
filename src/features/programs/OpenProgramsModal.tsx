import { useId } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '../../components/ui/Button';
import { buttonClass } from '../../components/ui/buttonStyles';
import { CloseButton } from '../../components/ui/CloseButton';
import { EmptyState } from '../../components/ui/EmptyState';
import { Modal } from '../../components/ui/Modal';
import { Skeleton } from '../../components/ui/Skeleton';
import { StatusBadge } from '../../components/ui/StatusBadge';
import {
  formatDaysLeft,
  getDaysUntilClose,
  getProgramStatus,
  getStatusLabel,
} from '../../lib/status';
import type { Category, Program } from '../../lib/supabase';
import { stagger } from '../../lib/motion';
import { getTktLabel } from '../../lib/tkt';
import { TktScale } from '../tkt/TktScale';
import { useOpenPrograms } from './api';
import { FROM_OPEN_PROGRAMS } from './navState';

interface OpenProgramsModalProps {
  onClose: () => void;
}

/** Sisa hari ≤ angka ini ditandai mendesak. */
const URGENT_DAYS = 7;

/** Lebar kartu: hampir selebar layar di mobile agar kartu berikutnya mengintip. */
const CARD_WIDTH = 'w-[82vw] max-w-[380px] shrink-0 snap-start sm:w-[360px]';

const ROW = 'gap-x-4 overflow-x-auto overscroll-x-contain px-5 py-6 sm:gap-x-5 sm:px-7';

function DaysLeft({ program }: { program: Program }) {
  const days = getDaysUntilClose(program);
  if (days === null || days > URGENT_DAYS) return null;
  return <span className="text-xs font-medium text-status-closed">{formatDaysLeft(days)}</span>;
}

/** Butir ketentuan umum yang ditampilkan di kartu; sisanya ada di halaman Detail. */
const MAX_REQUIREMENTS = 3;

/** Jumlah baris kartu; tiap elemen satu baris agar sejajar antarkartu. */
const CARD_ROWS = 'grid-rows-[repeat(7,auto)]';
const CARD_SPAN = 'row-span-7 grid grid-rows-subgrid';

/**
 * Kartu memakai CSS subgrid: tiap elemen (kategori, judul, status, deskripsi, ketentuan umum,
 * TKT, tombol) menempati satu baris yang tingginya dibagi dengan kartu lain di daftar,
 * sehingga semua elemen sejajar antarkartu. Baris kosong tetap dirender agar posisi tidak geser.
 */
function ProgramCard({ program, category }: { program: Program; category: Category }) {
  const titleId = `open-${program.slug}`;
  const requirements = program.requirements.filter((r) => r.trim());
  const shown = requirements.slice(0, MAX_REQUIREMENTS);
  const more = requirements.length - shown.length;

  return (
    <article
      aria-labelledby={titleId}
      className={`${CARD_WIDTH} ${CARD_SPAN} gap-0 rounded-2xl border-2 border-gold bg-white px-5 shadow-panel sm:px-6`}
    >
      <p className="pt-5 text-xs font-semibold uppercase tracking-wider text-navy-500 sm:pt-6">
        {category.name}
      </p>
      <h3 id={titleId} className="pt-1.5 text-lg font-bold leading-snug text-navy-900">
        {program.title}
      </h3>
      <div className="flex flex-wrap content-start items-center gap-x-3 gap-y-1 pt-2">
        <StatusBadge
          status={getProgramStatus(program)}
          label={getStatusLabel(program)}
          variant="soft"
        />
        <DaysLeft program={program} />
      </div>
      <div className="pt-3">
        {program.summary && (
          <p className="line-clamp-3 text-sm leading-relaxed text-neutral-500">{program.summary}</p>
        )}
      </div>
      <div className="pt-5">
        {shown.length > 0 && (
          <>
            <h4 className="text-sm font-bold text-navy-900">Ketentuan Umum</h4>
            <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-navy-700 marker:text-navy-500">
              {shown.map((r) => (
                <li key={r}>{r}</li>
              ))}
            </ul>
            {more > 0 && <p className="mt-1 text-sm text-neutral-500">+{more} ketentuan lain</p>}
          </>
        )}
      </div>

      <div className="pt-6">
        <p className="inline-block rounded-full bg-navy-900 px-2.5 py-0.5 text-xs font-semibold text-white">
          {getTktLabel(program)}
        </p>
        <TktScale program={program} size="sm" className="mt-2" />
      </div>

      <div className="grid grid-cols-2 content-end gap-3 pb-5 pt-6 sm:pb-6">
        <Link
          to={`/program/${program.slug}`}
          state={FROM_OPEN_PROGRAMS}
          aria-label={`Detail ${program.title}`}
          className={buttonClass('secondary', 'w-full whitespace-nowrap border-navy-900 px-3 text-base')}
        >
          Detail
        </Link>
        {program.apply_url ? (
          <a
            href={program.apply_url}
            target="_blank"
            rel="noopener noreferrer"
            className={buttonClass('accent', 'w-full whitespace-nowrap px-3 text-base')}
          >
            Ajukan Proposal
            <span className="sr-only"> {program.title} (membuka tab baru)</span>
          </a>
        ) : (
          <button
            type="button"
            disabled
            className={buttonClass('secondary', 'w-full whitespace-nowrap px-3 text-base')}
            title="Tautan pendaftaran belum tersedia"
          >
            Ajukan Proposal
          </button>
        )}
      </div>
    </article>
  );
}

function LoadingCards() {
  return (
    <div role="status" aria-label="Memuat daftar program" className={`${ROW} flex overflow-hidden`}>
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
          className={`${ROW} grid snap-x snap-mandatory scroll-px-5 grid-flow-col ${CARD_ROWS} justify-start gap-y-0 sm:scroll-px-7`}
        >
          {items.map(({ category, program }, i) => (
            <li
              key={program.id}
              className={`${CARD_SPAN} animate-rise`}
              style={stagger(i, 120, 250)}
            >
              <ProgramCard program={program} category={category} />
            </li>
          ))}
        </ul>
      )}
    </Modal>
  );
}
