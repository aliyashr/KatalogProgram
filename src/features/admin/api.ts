import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase, type Program } from '../../lib/supabase';
import { pickFreeSlug, slugify } from '../../lib/slug';
import { programKeys } from '../programs/queryKeys';
import { AdminDataError } from './errors';
import type { ProgramPayload } from './programSchema';

/** Di bawah `programKeys.all` agar satu invalidasi menyegarkan data publik & admin sekaligus. */
export const adminProgramKeys = {
  list: [...programKeys.all, 'admin', 'list'] as const,
  detail: (id: string) => [...programKeys.all, 'admin', 'detail', id] as const,
};

export const GUIDE_BUCKET = 'guides';
export const GUIDE_MAX_BYTES = 10 * 1024 * 1024;

const NO_ROWS_MESSAGE =
  'Perubahan tidak tersimpan: program tidak ditemukan atau akun Anda tidak lagi memiliki hak admin.';

/** Semua program (termasuk draf). RLS hanya mengembalikan draf untuk admin. */
export function useAdminPrograms() {
  return useQuery({
    queryKey: adminProgramKeys.list,
    queryFn: async (): Promise<Program[]> => {
      const { data, error } = await supabase
        .from('programs')
        .select('*')
        .order('updated_at', { ascending: false });
      if (error) throw error;
      return data;
    },
  });
}

export function useAdminProgram(id: string | undefined) {
  return useQuery({
    queryKey: adminProgramKeys.detail(id ?? ''),
    enabled: !!id,
    // Form diisi sekali dari data ini; jangan timpa ketikan admin dengan refetch latar.
    staleTime: Infinity,
    queryFn: async (): Promise<Program | null> => {
      const { data, error } = await supabase
        .from('programs')
        .select('*')
        .eq('id', id ?? '')
        .maybeSingle();
      if (error) throw error;
      return data;
    },
  });
}

/** Slug unik untuk program baru, dibuat dari judul (`judul`, `judul-2`, …). */
async function generateSlug(title: string): Promise<string> {
  const base = slugify(title) || 'program';
  const { data, error } = await supabase.from('programs').select('slug').like('slug', `${base}%`);
  if (error) throw error;
  return pickFreeSlug(
    base,
    data.map((row) => row.slug),
  );
}

/**
 * Simpan program baru (tanpa `id`) atau perbarui yang ada. Slug tidak diisi admin:
 * program baru mendapat slug dari judul, program lama mempertahankan slug-nya
 * agar tautan yang sudah tersebar tetap berlaku.
 */
async function saveProgram({
  id,
  payload,
}: {
  id?: string;
  payload: ProgramPayload;
}): Promise<Program> {
  if (id) {
    const { data, error } = await supabase
      .from('programs')
      .update(payload)
      .eq('id', id)
      .select()
      .maybeSingle();
    if (error) throw error;
    if (!data) throw new AdminDataError('no-rows', NO_ROWS_MESSAGE);
    return data;
  }
  const slug = await generateSlug(payload.title);
  const { data, error } = await supabase
    .from('programs')
    .insert({ ...payload, slug })
    .select()
    .single();
  if (error) throw error;
  return data;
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
    mutationFn: async (id: string) => {
      const { data, error } = await supabase.from('programs').delete().eq('id', id).select('id');
      if (error) throw error;
      if (data.length === 0) throw new AdminDataError('no-rows', NO_ROWS_MESSAGE);
    },
    onSuccess: invalidate,
  });
}

/** Unggah PDF panduan ke bucket `guides`, kembalikan URL publiknya. */
export function useUploadGuide() {
  return useMutation({
    mutationFn: async ({ file, slug }: { file: File; slug: string }): Promise<string> => {
      const base = slugify(file.name.replace(/\.pdf$/i, '')) || 'panduan';
      const folder = slug || 'tanpa-slug';
      const path = `${folder}/${Date.now()}-${base}.pdf`;
      const { error } = await supabase.storage.from(GUIDE_BUCKET).upload(path, file, {
        contentType: 'application/pdf',
        upsert: false,
      });
      if (error) throw error;
      return supabase.storage.from(GUIDE_BUCKET).getPublicUrl(path).data.publicUrl;
    },
  });
}
