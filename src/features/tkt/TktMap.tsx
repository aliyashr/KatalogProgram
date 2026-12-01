import { useId } from 'react';
import { Button } from '../../components/ui/Button';
import { EmptyState } from '../../components/ui/EmptyState';
import { Skeleton } from '../../components/ui/Skeleton';
import type { Program } from '../../lib/supabase';
import { ProgramRow } from './ProgramRow';
import { TKT_MAP_COLUMNS } from './tktStyles';
import { TktHeader } from './TktHeader';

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
    <div role="status" aria-label="Memuat program" className="space-y-6">
      {[0, 1, 2].map((i) => (
        <div key={i} className={TKT_MAP_COLUMNS}>
          <Skeleton className="h-[86px] rounded-2xl" />
          <Skeleton className="mt-3 h-11 rounded-full md:mt-0 lg:h-12" />
        </div>
      ))}
    </div>
  );
}

/** Peta eligibilitas TKT: header 1–9 + satu baris per program. */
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

      <div className="mt-4 md:mt-3">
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
          <ul aria-label="Daftar program" className="space-y-6 md:space-y-5">
            {programs.map((program) => (
              <li key={program.id}>
                <ProgramRow program={program} onSelect={onSelect} />
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
