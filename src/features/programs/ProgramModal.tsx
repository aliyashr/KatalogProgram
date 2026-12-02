import { useId } from 'react';
import { Link } from 'react-router-dom';
import { BackLink } from '../../components/ui/BackLink';
import { Button } from '../../components/ui/Button';
import { buttonClass } from '../../components/ui/buttonStyles';
import { CloseButton } from '../../components/ui/CloseButton';
import { EmptyState } from '../../components/ui/EmptyState';
import { Modal } from '../../components/ui/Modal';
import { Skeleton } from '../../components/ui/Skeleton';
import type { Program } from '../../lib/supabase';
import { useCategories, useProgram } from './api';
import { ProgramPreview } from './ProgramPreview';

type ProgramModalProps = {
  onClose: () => void;
  /** Bila ada, tampilkan tombol "Kembali" ke daftar. */
  onBack?: () => void;
} & (
  | { slug: string; program?: never; onDetail?: never }
  | {
      /** Pratinjau admin: tampilkan data ini tanpa mengambil dari server. */
      program: Program;
      /** Pengganti tautan "Detail" agar pratinjau tidak meninggalkan halaman form. */
      onDetail: () => void;
      slug?: never;
    }
);

function LoadingBody() {
  return (
    <div role="status" aria-label="Memuat program" className="space-y-4">
      <Skeleton className="h-8 w-3/4 rounded-lg" />
      <Skeleton className="h-5 w-28 rounded-full" />
      <Skeleton className="h-4 w-full rounded" />
      <Skeleton className="h-4 w-5/6 rounded" />
      <Skeleton className="h-7 w-full rounded-lg" />
    </div>
  );
}

/** Popup ringkas program (Group 21): judul, deskripsi, TKT, tujuan, Tutup/Detail. */
export function ProgramModal({
  slug,
  program: given,
  onClose,
  onBack,
  onDetail,
}: ProgramModalProps) {
  const titleId = useId();
  const descId = useId();
  const query = useProgram(given ? undefined : slug);
  const program = given ?? query.data;
  const isPending = !given && query.isPending;
  const isError = !given && query.isError;
  const { refetch, isRefetching } = query;
  const { data: categories } = useCategories();
  const category = categories?.find((c) => c.id === program?.category_id);

  return (
    <Modal
      onClose={onClose}
      labelledBy={titleId}
      describedBy={program?.summary ? descId : undefined}
      className="max-w-2xl p-5 sm:p-7 lg:w-2/3 lg:max-w-none lg:p-10"
    >
      <div className="mb-3 flex items-center justify-between gap-4">
        {onBack ? (
          <BackLink onClick={onBack} context="ke daftar" />
        ) : (
          <p className="text-xs font-semibold uppercase tracking-wider text-navy-500 sm:text-sm">
            {category?.name}
          </p>
        )}
        <CloseButton onClick={onClose} className="-mr-2 shrink-0" />
      </div>

      {isPending ? (
        <>
          <h2 id={titleId} className="sr-only">
            Memuat program
          </h2>
          <LoadingBody />
        </>
      ) : isError ? (
        <>
          <h2 id={titleId} className="sr-only">
            Gagal memuat program
          </h2>
          <EmptyState
            role="alert"
            title="Gagal memuat program"
            description="Periksa koneksi internet Anda, lalu coba lagi."
            action={
              <Button onClick={() => void refetch()} disabled={isRefetching}>
                {isRefetching ? 'Memuat…' : 'Coba lagi'}
              </Button>
            }
          />
        </>
      ) : !program ? (
        <>
          <h2 id={titleId} className="sr-only">
            Program tidak ditemukan
          </h2>
          <EmptyState
            title="Program tidak ditemukan"
            description="Program ini mungkin sudah tidak tersedia atau tautannya salah."
          />
        </>
      ) : (
        <ProgramPreview program={program} titleId={titleId} descId={descId} />
      )}

      <div className="-mx-5 -mb-5 mt-6 flex flex-col-reverse gap-3 rounded-b-2xl border-t border-neutral-200 bg-neutral-100 px-5 py-4 sm:-mx-7 sm:-mb-7 sm:flex-row sm:justify-end sm:px-7 lg:-mx-10 lg:-mb-10 lg:mt-8 lg:px-10 lg:py-6">
        <Button variant="secondary" onClick={onClose}>
          Tutup
        </Button>
        {program && onDetail && (
          <Button variant="accent" onClick={onDetail} className="sm:min-w-40">
            Detail
          </Button>
        )}
        {program && !onDetail && (
          <Link to={`/program/${program.slug}`} className={buttonClass('accent', 'sm:min-w-40')}>
            Detail
          </Link>
        )}
      </div>
    </Modal>
  );
}
