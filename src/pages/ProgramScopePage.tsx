import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { BackLink } from '../components/ui/BackLink';
import { Button } from '../components/ui/Button';
import { EmptyState } from '../components/ui/EmptyState';
import { Skeleton } from '../components/ui/Skeleton';
import { useProgram } from '../features/programs/api';
import { ApplyCard } from '../features/programs/ApplyCard';
import {
  detailCard as card,
  detailContainer as container,
} from '../features/programs/ProgramDetailView';
import { BulletList, DetailSection } from '../features/programs/ProgramSections';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import { findScope, parseSchemes } from '../lib/schemes';
import { getTktLabel } from '../lib/tkt';
import { NotFoundPage } from './NotFoundPage';

/** Kembali ke halaman detail program: lewat riwayat bila ada (status asal detail tetap terjaga). */
function ScopeBackLink({
  programSlug,
  programTitle,
}: {
  programSlug: string;
  programTitle: string;
}) {
  const location = useLocation();
  const navigate = useNavigate();
  const context = `ke ${programTitle}`;
  return (
    <div className="flex h-10 items-center">
      {location.key === 'default' ? (
        <BackLink to={`/program/${programSlug}`} context={context} />
      ) : (
        <BackLink onClick={() => navigate(-1)} context={context} />
      )}
    </div>
  );
}

/** Halaman satu ruang lingkup skema: deskripsi, luaran, dan persyaratan. */
export function ProgramScopePage() {
  const { slug, scope: scopeSlug } = useParams();
  const { data: program, isPending, isError, refetch, isRefetching } = useProgram(slug);
  const found = program ? findScope(parseSchemes(program.schemes), scopeSlug ?? '') : null;
  const notFound = !slug || (!isPending && !isError && !found);
  useDocumentMeta({
    title: notFound ? 'Halaman tidak ditemukan' : found?.scope.name,
    description: found?.scope.description || program?.summary,
  });

  if (!slug || !scopeSlug) return <NotFoundPage />;

  if (isPending) {
    return (
      <div className={container}>
        <div role="status" aria-label="Memuat ruang lingkup">
          <div className="h-10" />
          <div className={`${card} space-y-3`}>
            <Skeleton className="h-4 w-48 rounded" />
            <Skeleton className="h-8 w-2/3 rounded-lg" />
          </div>
          <div className={`${card} mt-6 space-y-3`}>
            <Skeleton className="h-5 w-40 rounded" />
            <Skeleton className="h-4 w-full rounded" />
            <Skeleton className="h-4 w-5/6 rounded" />
          </div>
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className={container}>
        <EmptyState
          role="alert"
          className="py-16"
          title="Gagal memuat ruang lingkup"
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

  if (!program || !found) return <NotFoundPage />;

  const { scheme, scope } = found;
  const hasTkt = scheme.tkt_start !== null && scheme.tkt_end !== null;
  const empty = !scope.description && scope.outputs.length === 0 && scope.requirements.length === 0;

  return (
    <div className={container}>
      <ScopeBackLink programSlug={program.slug} programTitle={program.title} />

      <section aria-labelledby="scope-title" className={card}>
        <p className="text-xs font-semibold uppercase tracking-wider text-navy-500">
          {program.title}
        </p>
        <h1
          id="scope-title"
          className="mt-1.5 text-xl font-bold leading-tight text-navy-900 sm:text-2xl"
        >
          {scope.name}
        </h1>
        <p className="mt-1 text-base text-navy-700 sm:text-lg">
          {scheme.name}
          {hasTkt && ` · ${getTktLabel(scheme)}`}
        </p>
      </section>

      <div
        className={`${card} mt-6 grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(320px,440px)] lg:gap-12`}
      >
        <div className="min-w-0 space-y-8">
          {empty ? (
            <p className="text-sm text-neutral-500">
              Informasi rinci ruang lingkup belum tersedia.
            </p>
          ) : (
            <>
              {scope.description && (
                <DetailSection title="Deskripsi">
                  <p className="whitespace-pre-line">{scope.description}</p>
                </DetailSection>
              )}
              {scope.outputs.length > 0 && (
                <DetailSection title="Luaran">
                  <BulletList items={scope.outputs} />
                </DetailSection>
              )}
              {scope.requirements.length > 0 && (
                <DetailSection title="Persyaratan">
                  <BulletList items={scope.requirements} />
                </DetailSection>
              )}
            </>
          )}
        </div>
        <aside className="order-first lg:order-none">
          <ApplyCard program={program} />
        </aside>
      </div>
    </div>
  );
}
