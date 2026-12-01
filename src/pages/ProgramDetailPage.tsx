import { Link, useParams } from 'react-router-dom';
import { Button } from '../components/ui/Button';
import { EmptyState } from '../components/ui/EmptyState';
import { Skeleton } from '../components/ui/Skeleton';
import { ApplyCard } from '../features/programs/ApplyCard';
import { useCategories, useProgram } from '../features/programs/api';
import { ProgramInfoCard } from '../features/programs/ProgramInfoCard';
import { ProgramSections } from '../features/programs/ProgramSections';
import { ProgramTimeline } from '../features/programs/ProgramTimeline';
import { TktScale } from '../features/tkt/TktScale';
import type { Program } from '../lib/supabase';
import { parseTimeline } from '../lib/timeline';
import { getTktLabel } from '../lib/tkt';
import { NotFoundPage } from './NotFoundPage';

const container = 'mx-auto w-full max-w-page px-4 pb-16 sm:px-8 lg:px-12 lg:pb-24 2xl:px-[70px]';
const card = 'rounded-2xl border border-neutral-200 bg-white p-5 sm:p-7 lg:p-8';

function BackLink({ categoryId }: { categoryId: number }) {
  const { data: categories } = useCategories();
  const category = categories?.find((c) => c.id === categoryId);
  // Tinggi tetap agar kartu tidak bergeser saat kategori selesai dimuat.
  return (
    <div className="flex h-10 items-center">
      {category && (
        <Link
          to={`/kategori/${category.slug}`}
          className="-ml-2 rounded-lg px-2 py-1 text-sm font-medium text-navy-500 transition-colors hover:bg-neutral-100 hover:text-navy-900"
        >
          ← Kembali ke {category.name}
        </Link>
      )}
    </div>
  );
}

function hasLeftContent(p: Program, timelineCount: number): boolean {
  return (
    timelineCount > 0 ||
    Boolean(p.about?.trim() || p.summary?.trim()) ||
    [p.goals, p.requirements, p.outputs].some((list) => list.some((s) => s.trim()))
  );
}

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
        <div className={`${card} mt-5 grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(320px,440px)]`}>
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

  const timeline = parseTimeline(program.timeline);
  const showLeft = hasLeftContent(program, timeline.length);

  return (
    <div className={container}>
      <BackLink categoryId={program.category_id} />

      <section aria-labelledby="program-title" className={card}>
        <h1
          id="program-title"
          className="text-2xl font-bold leading-tight text-navy-900 sm:text-3xl"
        >
          {program.title}
        </h1>
        <p className="mt-2 text-lg text-navy-700 sm:text-2xl">{getTktLabel(program)}</p>
        <TktScale program={program} size="lg" className="mt-5" />
      </section>

      <div
        className={`${card} mt-5 grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(320px,440px)] lg:gap-12`}
      >
        {/* Di mobile kartu aksi tampil lebih dulu; kolom konten tidak punya elemen fokus, jadi urutan fokus tetap wajar. */}
        <div className="min-w-0 space-y-10">
          {showLeft ? (
            <>
              <ProgramSections program={program} />
              <ProgramTimeline items={timeline} />
            </>
          ) : (
            <p className="text-sm text-neutral-500">Informasi rinci program belum tersedia.</p>
          )}
        </div>
        <aside className="order-first space-y-5 lg:order-none">
          <ApplyCard program={program} />
          <ProgramInfoCard program={program} />
        </aside>
      </div>
    </div>
  );
}
