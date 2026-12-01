import type { Session } from '@supabase/supabase-js';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useCallback, useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';

export const authKeys = {
  isAdmin: (userId: string) => ['auth', 'is-admin', userId] as const,
};

export interface SessionState {
  session: Session | null;
  /** true sampai sesi tersimpan (localStorage) selesai dibaca. */
  loading: boolean;
}

/** Sesi Supabase Auth saat ini, ikut berubah saat login/logout/refresh token. */
export function useSession(): SessionState {
  const [state, setState] = useState<SessionState>({ session: null, loading: true });

  useEffect(() => {
    let active = true;
    void supabase.auth.getSession().then(({ data }) => {
      if (active) setState({ session: data.session, loading: false });
    });
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      if (active) setState({ session, loading: false });
    });
    return () => {
      active = false;
      data.subscription.unsubscribe();
    };
  }, []);

  return state;
}

/**
 * Apakah user terdaftar di tabel `admins`. RLS hanya mengizinkan user membaca
 * barisnya sendiri, jadi hasil kosong = bukan admin. Ini hanya untuk UX —
 * hak tulis tetap ditegakkan RLS di server.
 */
export function useIsAdmin(userId: string | undefined) {
  return useQuery({
    queryKey: authKeys.isAdmin(userId ?? ''),
    enabled: !!userId,
    staleTime: 60 * 1000,
    queryFn: async (): Promise<boolean> => {
      const { data, error } = await supabase
        .from('admins')
        .select('user_id')
        .eq('user_id', userId ?? '')
        .maybeSingle();
      if (error) throw error;
      return data !== null;
    },
  });
}

export async function signIn(email: string, password: string): Promise<void> {
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) throw error;
}

/** Logout + buang seluruh cache (termasuk data draf yang hanya boleh dilihat admin). */
export function useSignOut() {
  const queryClient = useQueryClient();
  return useCallback(async () => {
    await supabase.auth.signOut();
    queryClient.clear();
  }, [queryClient]);
}
