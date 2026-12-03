import type { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { Button } from '../../components/ui/Button';
import { EmptyState } from '../../components/ui/EmptyState';
import { useAdminSession } from './api';

/** Dikirim lewat `location.state` ke halaman login. */
export interface LoginLocationState {
  from?: string;
}

function Checking() {
  return (
    <div role="status" className="flex min-h-screen items-center justify-center text-navy-700">
      Memeriksa akses admin…
    </div>
  );
}

/**
 * Gerbang halaman admin: wajib punya sesi admin yang masih berlaku. Ini lapisan UX;
 * penjaga utama tetap server (setiap endpoint /api/admin memeriksa sesi).
 */
export function RequireAdmin({ children }: { children: ReactNode }) {
  const session = useAdminSession();
  const location = useLocation();

  if (session.isError) {
    return (
      <div className="flex min-h-screen items-center justify-center px-4">
        <EmptyState
          role="alert"
          title="Gagal memeriksa akses admin"
          description="Periksa koneksi internet Anda, lalu coba lagi."
          action={
            <Button onClick={() => void session.refetch()} disabled={session.isFetching}>
              {session.isFetching ? 'Memeriksa…' : 'Coba lagi'}
            </Button>
          }
        />
      </div>
    );
  }

  if (session.isPending) return <Checking />;

  if (!session.data) {
    const state: LoginLocationState = { from: location.pathname + location.search };
    return <Navigate to="/admin/login" replace state={state} />;
  }

  return <>{children}</>;
}
