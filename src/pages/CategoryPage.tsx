import { Link, useParams } from 'react-router-dom';
import { Button } from '../components/ui/Button';
import { EmptyState } from '../components/ui/EmptyState';
import { Skeleton } from '../components/ui/Skeleton';
import { useCategory, useProgramsByCategory } from '../features/programs/api';
import { TktMap } from '../features/tkt/TktMap';
import { useModalParam } from '../hooks/useModalParam';
import { NotFoundPage } from './NotFoundPage';

const container = 'mx-auto w-full max-w-page px-4 pb-16 sm:px-8 lg:px-12 lg:pb-24 2xl:px-[70px]';

export function CategoryPage() {
  const { slug } = useParams();
  const modal = useModalParam();
  const category = useCategory(slug);
  const programs = useProgramsByCategory(slug);

  if (!slug) return <NotFoundPage />;
  if (category.isSuccess && !category.data) return <NotFoundPage />;

  return (
    <div className={container}>
      <div className="flex h-10 items-center">
        <Link
          to="/"
          className="-ml-2 rounded-lg px-2 py-1 text-sm font-medium text-navy-500 transition-colors hover:bg-neutral-100 hover:text-navy-900"
        >
          ← kembali
        </Link>
      </div>

      {category.isError ? (
        <EmptyState
          role="alert"
          className="py-16"
          title="Gagal memuat kategori"
          description="Periksa koneksi internet Anda, lalu coba lagi."
          action={
            <Button onClick={() => void category.refetch()} disabled={category.isRefetching}>
              {category.isRefetching ? 'Memuat…' : 'Coba lagi'}
            </Button>
          }
        />
      ) : (
        <>
          <header className="mb-8 lg:mb-4">
            {category.data ? (
              <>
                <h1 className="text-3xl font-bold text-navy-900 lg:text-[40px]">
                  {category.data.name}
                </h1>
                <p className="mt-1 max-w-2xl text-sm text-neutral-500 sm:text-base">
                  {category.data.description ?? 'Program Pendanaan Riset dan Pengembangan'}
                </p>
              </>
            ) : (
              <div role="status" aria-label="Memuat kategori" className="space-y-2">
                <Skeleton className="h-10 w-56 rounded-lg" />
                <Skeleton className="h-5 w-80 max-w-full rounded" />
              </div>
            )}
          </header>

          <TktMap
            programs={programs.data}
            isPending={programs.isPending}
            isError={programs.isError}
            isRefetching={programs.isRefetching}
            onRetry={() => void programs.refetch()}
            onSelect={(programSlug) => modal.open('program', programSlug)}
          />
        </>
      )}
    </div>
  );
}
