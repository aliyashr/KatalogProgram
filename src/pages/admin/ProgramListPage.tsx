import { useId, useMemo, useState } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router-dom';
import { Button } from '../../components/ui/Button';
import { PlusIcon } from '../../features/programs/infoIcons';
import { buttonClass } from '../../components/ui/buttonStyles';
import { EmptyState } from '../../components/ui/EmptyState';
import { Modal } from '../../components/ui/Modal';
import { Skeleton } from '../../components/ui/Skeleton';
import { useAdminPrograms, useDeleteProgram } from '../../features/admin/api';
import { describeError } from '../../features/admin/errors';
import { readFlash } from '../../features/admin/flash';
import { filterPrograms } from '../../features/admin/filterPrograms';
import { adminCardClass, inputClass, labelClass } from '../../features/admin/formStyles';
import { ProgramCardList } from '../../features/admin/ProgramCardList';
import { useCategories } from '../../features/programs/api';
import type { Program } from '../../types/models';
import { useDocumentMeta } from '../../hooks/useDocumentMeta';

interface DeleteDialogProps {
  program: Program;
  onClose: () => void;
  onDeleted: (title: string) => void;
}

function DeleteDialog({ program, onClose, onDeleted }: DeleteDialogProps) {
  const titleId = useId();
  const descId = useId();
  const remove = useDeleteProgram();

  const confirm = () => {
    remove.mutate(program.id, { onSuccess: () => onDeleted(program.title) });
  };

  return (
    <Modal
      onClose={remove.isPending ? () => undefined : onClose}
      labelledBy={titleId}
      describedBy={descId}
      className="max-w-md p-6"
    >
      <h2 id={titleId} className="text-lg font-bold text-navy-900">
        Hapus program?
      </h2>
      <p id={descId} className="mt-2 text-sm text-navy-700">
        <strong className="font-semibold">{program.title}</strong> akan dihapus permanen dari
        katalog. Tindakan ini tidak bisa dibatalkan.
      </p>
      {remove.isError && (
        <p role="alert" className="mt-4 rounded-lg bg-danger-soft px-3 py-2 text-sm text-danger">
          {describeError(remove.error)}
        </p>
      )}
      <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <Button variant="secondary" onClick={onClose} disabled={remove.isPending} data-autofocus>
          Batal
        </Button>
        <Button onClick={confirm} disabled={remove.isPending}>
          {remove.isPending ? 'Menghapus…' : 'Hapus program'}
        </Button>
      </div>
    </Modal>
  );
}

function LoadingTable() {
  return (
    <div
      role="status"
      aria-label="Memuat daftar program"
      className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3"
    >
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <Skeleton key={i} className="h-48 w-full rounded-xl" />
      ))}
    </div>
  );
}

export function ProgramListPage() {
  const programs = useAdminPrograms();
  const categories = useCategories();
  const location = useLocation();
  const [params, setParams] = useSearchParams();
  const [toDelete, setToDelete] = useState<Program | null>(null);
  useDocumentMeta({ title: 'Admin · Daftar program' });
  const [notice, setNotice] = useState<string | undefined>(() => readFlash(location.state));

  const query = params.get('q') ?? '';
  const categoryId = params.get('kategori') ?? '';

  const setParam = (key: string, value: string) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    setParams(next, { replace: true });
  };

  const visible = useMemo(
    () => filterPrograms(programs.data ?? [], categoryId, query),
    [programs.data, categoryId, query],
  );

  const total = programs.data?.length ?? 0;

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-navy-900">Program</h1>
          {programs.data && (
            <p className="mt-1 text-sm text-navy-500">
              {visible.length === total
                ? `${total} program`
                : `${visible.length} dari ${total} program`}
            </p>
          )}
        </div>
        <Link to="/admin/program/baru" className={buttonClass('accent')}>
          <PlusIcon />
          Tambah program
        </Link>
      </div>

      <div aria-live="polite">
        {notice && (
          <p className="mt-5 rounded-lg bg-white px-4 py-3 text-sm text-navy-900 shadow-panel">
            {notice}
          </p>
        )}
      </div>

      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-end">
        <div className="sm:w-80">
          <label htmlFor="cari-program" className={labelClass}>
            Cari
          </label>
          <input
            id="cari-program"
            type="search"
            value={query}
            onChange={(e) => setParam('q', e.target.value)}
            placeholder="Judul program"
            className={inputClass}
          />
        </div>
        <div className="sm:w-60">
          <label htmlFor="filter-kategori" className={labelClass}>
            Kategori
          </label>
          <select
            id="filter-kategori"
            value={categoryId}
            onChange={(e) => setParam('kategori', e.target.value)}
            className={inputClass}
          >
            <option value="">Semua kategori</option>
            {categories.data?.map((c) => (
              <option key={c.id} value={String(c.id)}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="mt-5">
        {programs.isPending ? (
          <LoadingTable />
        ) : programs.isError ? (
          <EmptyState
            role="alert"
            className={adminCardClass}
            title="Gagal memuat program"
            description={describeError(programs.error)}
            action={
              <Button onClick={() => void programs.refetch()} disabled={programs.isRefetching}>
                {programs.isRefetching ? 'Memuat…' : 'Coba lagi'}
              </Button>
            }
          />
        ) : total === 0 ? (
          <EmptyState
            className={adminCardClass}
            title="Belum ada program"
            description="Tambahkan program pertama untuk mulai mengisi katalog."
          />
        ) : visible.length === 0 ? (
          <EmptyState
            className={adminCardClass}
            title="Tidak ada program yang cocok"
            description="Ubah kata kunci atau pilih kategori lain."
            action={
              <Button variant="secondary" onClick={() => setParams({}, { replace: true })}>
                Hapus filter
              </Button>
            }
          />
        ) : (
          <ProgramCardList
            programs={visible}
            categories={categories.data ?? []}
            onDelete={(p) => {
              setNotice(undefined);
              setToDelete(p);
            }}
          />
        )}
      </div>

      {toDelete && (
        <DeleteDialog
          program={toDelete}
          onClose={() => setToDelete(null)}
          onDeleted={(title) => {
            setToDelete(null);
            setNotice(`Program “${title}” telah dihapus.`);
          }}
        />
      )}
    </div>
  );
}
