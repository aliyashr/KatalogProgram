import { Button } from '../components/ui/Button';
import { EmptyState } from '../components/ui/EmptyState';
import { Skeleton } from '../components/ui/Skeleton';
import { CategoryCard } from '../features/categories/CategoryCard';
import { useCategories, useProgramCountByCategory } from '../features/programs/api';
import { OpenProgramsButton } from '../features/programs/OpenProgramsButton';
import { TktExplainer } from '../features/tkt/TktExplainer';
import { stagger } from '../lib/motion';
import { useModalParam } from '../hooks/useModalParam';
import { useDocumentMeta } from '../hooks/useDocumentMeta';

function CategoryGrid() {
  const categories = useCategories();
  const counts = useProgramCountByCategory();

  if (categories.isPending) {
    return (
      <div role="status" aria-label="Memuat kategori" className="contents">
        {[0, 1, 2, 3].map((i) => (
          <Skeleton key={i} className="min-h-[155px] rounded-[28px]" />
        ))}
      </div>
    );
  }

  if (categories.isError) {
    return (
      <EmptyState
        role="alert"
        className="col-span-full"
        title="Gagal memuat kategori program"
        description="Periksa koneksi internet Anda, lalu coba lagi."
        action={
          <Button onClick={() => void categories.refetch()} disabled={categories.isRefetching}>
            {categories.isRefetching ? 'Memuat…' : 'Coba lagi'}
          </Button>
        }
      />
    );
  }

  if (categories.data.length === 0) {
    return <EmptyState className="col-span-full" title="Belum ada kategori program" />;
  }

  return (
    <>
      {categories.data.map((category, i) => (
        <CategoryCard
          key={category.id}
          style={stagger(i, 130, 200)}
          category={category}
          programCount={counts.data ? (counts.data[category.id] ?? 0) : undefined}
        />
      ))}
    </>
  );
}

export function HomePage() {
  const modal = useModalParam();
  useDocumentMeta({});

  return (
    <section className="mx-auto w-full max-w-page px-4 pb-20 pt-10 sm:px-8 lg:pb-28 lg:pt-24">
      <h1 className="animate-rise text-center text-[26px] leading-tight text-navy-900 sm:text-4xl lg:text-[44px]">
        <span className="block font-bold">PROGRAM PENDANAAN</span>
        <span className="block font-normal">RISET DAN PENGEMBANGAN</span>
      </h1>

      <div className="mx-auto mt-10 grid max-w-[1440px] grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-6 lg:mt-16 lg:grid-cols-4 lg:gap-10">
        <CategoryGrid />
      </div>

      <div className="mt-10 flex animate-rise justify-center lg:mt-16" style={stagger(0, 0, 750)}>
        <OpenProgramsButton onClick={() => modal.open('daftar', 'dibuka')} />
      </div>

      <TktExplainer className="mx-auto mt-16 max-w-[1440px] lg:mt-24" />
    </section>
  );
}
