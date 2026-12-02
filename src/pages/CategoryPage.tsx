import { useParams } from 'react-router-dom';
import { BackLink } from '../components/ui/BackLink';
import { Button } from '../components/ui/Button';
import { EmptyState } from '../components/ui/EmptyState';
import { Skeleton } from '../components/ui/Skeleton';
import { useCategory, useProgramsByCategory } from '../features/programs/api';
import { TktMap } from '../features/tkt/TktMap';
import { useModalParam } from '../hooks/useModalParam';
import { NotFoundPage } from './NotFoundPage';
import { useDocumentMeta } from '../hooks/useDocumentMeta';

const container = 'mx-auto w-full max-w-page px-4 pb-16 sm:px-8 lg:px-12 lg:pb-24 2xl:px-[70px]';

export function CategoryPage() {
  const { slug } = useParams();
  const modal = useModalParam();
  const category = useCategory(slug);
  const programs = useProgramsByCategory(slug);
  const notFound = !slug || (category.isSuccess && !category.data);
  useDocumentMeta({
    title: notFound ? 'Halaman tidak ditemukan' : category.data?.name,
    description: category.data
      ? `Peta TKT program pendanaan kategori ${category.data.name}: rentang TKT, status pendaftaran, dan detail tiap program.`
      : undefined,
  });

  if (!slug) return <NotFoundPage />;
  if (category.isSuccess && !category.data) return <NotFoundPage />;

  return (
    <div className={container}>
      <div className="flex h-10 items-center">
        <BackLink to="/" context="ke beranda" />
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
              <h1 className="text-3xl font-bold text-navy-900 lg:text-[40px]">
                {category.data.name}
              </h1>
            ) : (
              <div role="status" aria-label="Memuat kategori" className="space-y-2">
                <Skeleton className="h-10 w-56 rounded-lg" />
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
