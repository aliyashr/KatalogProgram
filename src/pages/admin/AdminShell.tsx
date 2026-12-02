import { AdminLayout } from '../../components/layout/AdminLayout';
import { RequireAdmin } from '../../features/auth/RequireAdmin';

/** Kerangka rute admin: cek hak admin, lalu layout admin. */
export function AdminShell() {
  return (
    <RequireAdmin>
      <AdminLayout />
    </RequireAdmin>
  );
}
