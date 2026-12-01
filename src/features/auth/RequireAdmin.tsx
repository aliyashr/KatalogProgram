import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { Button } from '../../components/ui/Button';
import { EmptyState } from '../../components/ui/EmptyState';
import { useIsAdmin, useSession, useSignOut } from './api';

/** Dikirim lewat `location.state` ke halaman login. */
export interface LoginLocationState {
  from?: string;
  notice?: 'not-admin';
}

function Checking() {
  return (
    <div role="status" className="flex min-h-screen items-center justify-center text-navy-700">
      Memeriksa akses admin…
    </div>
  );
}

/**
 * Gerbang halaman admin: wajib punya sesi DAN terdaftar di tabel `admins`.
 * User login yang bukan admin langsung di-logout dan diarahkan ke halaman login
 * dengan pesan. Ini lapisan UX; penjaga utama tetap RLS di database.
 */
export function RequireAdmin({ children }: { children: ReactNode }) {
  const { session, loading } = useSession();
  const userId = session?.user.id;
  const isAdmin = useIsAdmin(userId);
  const signOut = useSignOut();
  const navigate = useNavigate();
  const location = useLocation();
  const [denying, setDenying] = useState(false);
  const denyStarted = useRef(false);

  useEffect(() => {
    if (isAdmin.data !== false || denyStarted.current) return;
    denyStarted.current = true;
    setDenying(true);
    void signOut().finally(() => {
      navigate('/admin/login', {
        replace: true,
        state: { notice: 'not-admin' } satisfies LoginLocationState,
      });
    });
  }, [isAdmin.data, signOut, navigate]);

  if (denying || loading) return <Checking />;

  if (!session) {
    const state: LoginLocationState = { from: location.pathname + location.search };
    return <Navigate to="/admin/login" replace state={state} />;
  }

  if (isAdmin.isError) {
    return (
      <div className="flex min-h-screen items-center justify-center px-4">
        <EmptyState
          role="alert"
          title="Gagal memeriksa akses admin"
          description="Periksa koneksi internet Anda, lalu coba lagi."
          action={
            <Button onClick={() => void isAdmin.refetch()} disabled={isAdmin.isFetching}>
              {isAdmin.isFetching ? 'Memeriksa…' : 'Coba lagi'}
            </Button>
          }
        />
      </div>
    );
  }

  if (isAdmin.data !== true) return <Checking />;

  return <>{children}</>;
}
