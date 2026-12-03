import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api, getOrNull } from '../../lib/api';
import type { Program } from '../../types/models';
import { programKeys } from '../programs/queryKeys';
import type { ProgramPayload } from './programSchema';

/** Di bawah `programKeys.all` agar satu invalidasi menyegarkan data publik & admin sekaligus. */
export const adminProgramKeys = {
  list: [...programKeys.all, 'admin', 'list'] as const,
  detail: (id: string) => [...programKeys.all, 'admin', 'detail', id] as const,
};

/** Sama dengan batas di server (server/routes/guides.ts). */
export const GUIDE_MAX_BYTES = 10 * 1024 * 1024;

/** Semua program termasuk draf & yang TKT-nya belum diisi (hanya untuk sesi admin). */
export function useAdminPrograms() {
  return useQuery({
    queryKey: adminProgramKeys.list,
    queryFn: () => api.get<Program[]>('/api/admin/programs'),
  });
}

export function useAdminProgram(id: string | undefined) {
  return useQuery({
    queryKey: adminProgramKeys.detail(id ?? ''),
    enabled: !!id,
    // Form diisi sekali dari data ini; jangan timpa ketikan admin dengan refetch latar.
    staleTime: Infinity,
    queryFn: () => getOrNull<Program>(`/api/admin/programs/${encodeURIComponent(id ?? '')}`),
  });
}

/**
 * Simpan program baru (tanpa `id`) atau perbarui yang ada. Slug tidak diisi admin:
 * server membuatnya dari judul saat program dibuat dan tidak mengubahnya saat diedit,
 * agar tautan yang sudah tersebar tetap berlaku.
 */
function saveProgram({ id, payload }: { id?: string; payload: ProgramPayload }): Promise<Program> {
  return id
    ? api.patch<Program>(`/api/admin/programs/${encodeURIComponent(id)}`, payload)
    : api.post<Program>('/api/admin/programs', payload);
}

function useInvalidatePrograms() {
  const queryClient = useQueryClient();
  return () => queryClient.invalidateQueries({ queryKey: programKeys.all });
}

export function useSaveProgram() {
  const queryClient = useQueryClient();
  const invalidate = useInvalidatePrograms();
  return useMutation({
    mutationFn: saveProgram,
    onSuccess: async (saved) => {
      queryClient.setQueryData(adminProgramKeys.detail(saved.id), saved);
      await invalidate();
    },
  });
}

export function useDeleteProgram() {
  const invalidate = useInvalidatePrograms();
  return useMutation({
    mutationFn: (id: string) => api.delete(`/api/admin/programs/${encodeURIComponent(id)}`),
    onSuccess: invalidate,
  });
}

/** Unggah PDF panduan ke server, kembalikan path-nya (`/uploads/guides/...`). */
export function useUploadGuide() {
  return useMutation({
    mutationFn: async ({ file, slug }: { file: File; slug: string }): Promise<string> => {
      const body = new FormData();
      body.append('slug', slug);
      body.append('file', file);
      const { url } = await api.post<{ url: string }>('/api/admin/guides', body);
      return url;
    },
  });
}
