import { useParams } from 'react-router-dom';
import { Button } from '../components/ui/Button';
import { EmptyState } from '../components/ui/EmptyState';
import { Skeleton } from '../components/ui/Skeleton';
import { useProgram } from '../features/programs/api';
import {
  detailCard as card,
  detailContainer as container,
  ProgramDetailView,
} from '../features/programs/ProgramDetailView';
import { NotFoundPage } from './NotFoundPage';
import { useDocumentMeta } from '../hooks/useDocumentMeta';

function LoadingView() {
  return (
    <div className={container}>
      <div role="status" aria-label="Memuat program">
        <div className="h-10" />
        <div className={`${card} space-y-4`}>
          <Skeleton className="h-8 w-2/3 rounded-lg" />
          <Skeleton className="h-5 w-24 rounded" />
          <Skeleton className="h-14 w-full rounded-lg" />
        </div>
        <div className={`${card} mt-6 grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(320px,440px)]`}>
          <div className="space-y-3">
            <Skeleton className="h-5 w-40 rounded" />
            <Skeleton className="h-4 w-full rounded" />
            <Skeleton className="h-4 w-5/6 rounded" />
          </div>
          <Skeleton className="h-56 rounded-2xl" />
        </div>
      </div>
    </div>
  );
}

export function ProgramDetailPage() {
  const { slug } = useParams();
  const { data: program, isPending, isError, refetch, isRefetching } = useProgram(slug);
  const notFound = !slug || (!isPending && !isError && !program);
  useDocumentMeta({
    title: notFound ? 'Halaman tidak ditemukan' : program?.title,
    description: program?.summary,
  });

  if (!slug) return <NotFoundPage />;
  if (isPending) return <LoadingView />;

  if (isError) {
    return (
      <div className={container}>
        <EmptyState
          role="alert"
          className="py-16"
          title="Gagal memuat program"
          description="Periksa koneksi internet Anda, lalu coba lagi."
          action={
            <Button onClick={() => void refetch()} disabled={isRefetching}>
              {isRefetching ? 'Memuat…' : 'Coba lagi'}
            </Button>
          }
        />
      </div>
    );
  }

  if (!program) return <NotFoundPage />;

  return <ProgramDetailView program={program} />;
}
