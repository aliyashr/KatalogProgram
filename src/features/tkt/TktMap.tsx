import { useId } from 'react';
import { Button } from '../../components/ui/Button';
import { EmptyState } from '../../components/ui/EmptyState';
import { Skeleton } from '../../components/ui/Skeleton';
import type { Program } from '../../lib/supabase';
import { stagger } from '../../lib/motion';
import { ProgramRow } from './ProgramRow';
import { TktHeader } from './TktHeader';
import { TktTable } from './TktTable';

interface TktMapProps {
  programs: Program[] | undefined;
  isPending: boolean;
  isError: boolean;
  isRefetching: boolean;
  onRetry: () => void;
  onSelect: (slug: string) => void;
}

function LoadingRows() {
  return (
    <div role="status" aria-label="Memuat program" className="space-y-3">
      <Skeleton className="hidden h-20 rounded-2xl md:block" />
      {[0, 1, 2].map((i) => (
        <Skeleton key={i} className="h-36 rounded-2xl md:h-28" />
      ))}
    </div>
  );
}

/**
 * Peta eligibilitas TKT untuk membandingkan program. Desktop: tabel simetris (program × TKT 1–9).
 * Mobile: kartu per program dengan skala TKT bernomor.
 */
export function TktMap({
  programs,
  isPending,
  isError,
  isRefetching,
  onRetry,
  onSelect,
}: TktMapProps) {
  const titleId = useId();

  return (
    <section aria-labelledby={titleId}>
      <TktHeader titleId={titleId} />

      <div className="mt-4">
        {isPending ? (
          <LoadingRows />
        ) : isError ? (
          <EmptyState
            role="alert"
            title="Gagal memuat program"
            description="Periksa koneksi internet Anda, lalu coba lagi."
            action={
              <Button onClick={onRetry} disabled={isRefetching}>
                {isRefetching ? 'Memuat…' : 'Coba lagi'}
              </Button>
            }
          />
        ) : !programs || programs.length === 0 ? (
          <EmptyState
            title="Belum ada program di kategori ini"
            description="Program akan tampil di sini setelah diterbitkan."
          />
        ) : (
          <>
            <TktTable programs={programs} onSelect={onSelect} />
            <ul aria-label="Daftar program" className="space-y-3 md:hidden">
              {programs.map((program, i) => (
                <li key={program.id} className="animate-rise" style={stagger(i)}>
                  <ProgramRow program={program} onSelect={onSelect} />
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
    </section>
  );
}
