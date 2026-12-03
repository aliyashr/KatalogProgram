import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useCallback } from 'react';
import { ApiError, api } from '../../lib/api';

export interface AdminUser {
  email: string;
}

export const authKeys = {
  me: ['auth', 'me'] as const,
};

/** Admin yang sedang login, atau `null` bila belum/tidak lagi punya sesi. */
async function fetchMe(): Promise<AdminUser | null> {
  try {
    return await api.get<AdminUser>('/api/auth/me');
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) return null;
    throw error;
  }
}

/**
 * Sesi admin dari cookie httpOnly. Hanya akun di tabel `admins` yang bisa login, jadi
 * punya sesi = admin. Ini untuk UX; hak tulis tetap ditegakkan server di setiap request.
 */
export function useAdminSession() {
  return useQuery({ queryKey: authKeys.me, queryFn: fetchMe, staleTime: 60 * 1000 });
}

export function useSignIn() {
  const queryClient = useQueryClient();
  return useCallback(
    async (email: string, password: string): Promise<void> => {
      const user = await api.post<AdminUser>('/api/auth/login', { email, password });
      queryClient.setQueryData(authKeys.me, user);
    },
    [queryClient],
  );
}

/** Logout + buang seluruh cache (termasuk data draf yang hanya boleh dilihat admin). */
export function useSignOut() {
  const queryClient = useQueryClient();
  return useCallback(async () => {
    try {
      await api.post('/api/auth/logout');
    } catch {
      // Tetap keluar di sisi browser walau server tidak terjangkau; sesi server kedaluwarsa sendiri.
    }
    queryClient.clear();
    queryClient.setQueryData(authKeys.me, null);
  }, [queryClient]);
}
