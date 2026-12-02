import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { BackLink } from '../../components/ui/BackLink';
import { Button } from '../../components/ui/Button';
import { EmptyState } from '../../components/ui/EmptyState';
import { Skeleton } from '../../components/ui/Skeleton';
import { useAdminProgram, useSaveProgram } from '../../features/admin/api';
import { describeError } from '../../features/admin/errors';
import { adminCardClass } from '../../features/admin/formStyles';
import { readFlash, type AdminFlashState } from '../../features/admin/flash';
import { ProgramForm } from '../../features/admin/ProgramForm';
import { EMPTY_PROGRAM_FORM, toFormValues } from '../../features/admin/programSchema';
import { useCategories } from '../../features/programs/api';
import { useDocumentMeta } from '../../hooks/useDocumentMeta';

function Header({ title }: { title: string }) {
  return (
    <div className="mb-6">
      <BackLink to="/admin" context="ke daftar program" />
      <h1 className="mt-2 text-2xl font-bold text-navy-900">{title}</h1>
    </div>
  );
}

/** Buat program (`/admin/program/baru`) atau edit (`/admin/program/:id`). */
export function ProgramFormPage() {
  const { id } = useParams();
  const isEdit = id !== undefined;
  const navigate = useNavigate();
  const location = useLocation();
  const categories = useCategories();
  const existing = useAdminProgram(id);
  const save = useSaveProgram();

  const title = isEdit ? 'Edit program' : 'Tambah program';
  useDocumentMeta({ title: `Admin · ${title}` });
  const pending = categories.isPending || (isEdit && existing.isPending);
  const failed = categories.isError || (isEdit && existing.isError);

  if (pending) {
    return (
      <div className="mx-auto max-w-3xl">
        <Header title={title} />
        <div role="status" aria-label="Memuat formulir" className="space-y-4">
          <Skeleton className="h-64 w-full rounded-2xl" />
          <Skeleton className="h-40 w-full rounded-2xl" />
        </div>
      </div>
    );
  }

  if (failed) {
    const retry = () => {
      void categories.refetch();
      if (isEdit) void existing.refetch();
    };
    return (
      <div className="mx-auto max-w-3xl">
        <Header title={title} />
        <EmptyState
          role="alert"
          className={adminCardClass}
          title="Gagal memuat formulir"
          description={describeError(categories.error ?? existing.error)}
          action={<Button onClick={retry}>Coba lagi</Button>}
        />
      </div>
    );
  }

  const program = existing.data ?? undefined;
  if (isEdit && !program) {
    return (
      <div className="mx-auto max-w-3xl">
        <Header title={title} />
        <EmptyState
          className={adminCardClass}
          title="Program tidak ditemukan"
          description="Program ini mungkin sudah dihapus."
        />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl">
      <Header title={title} />
      <ProgramForm
        key={program?.id ?? 'baru'}
        program={program}
        defaultValues={program ? toFormValues(program) : EMPTY_PROGRAM_FORM}
        categories={categories.data ?? []}
        initialNotice={readFlash(location.state)}
        onSave={async (payload) => {
          const saved = await save.mutateAsync({ id: program?.id, payload });
          if (!program) {
            navigate(`/admin/program/${saved.id}`, {
              replace: true,
              state: { flash: 'Program dibuat.' } satisfies AdminFlashState,
            });
          }
          return saved;
        }}
      />
    </div>
  );
}
