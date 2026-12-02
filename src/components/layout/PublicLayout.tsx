import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { OpenProgramsModal } from '../../features/programs/OpenProgramsModal';
import { useModalParam } from '../../hooks/useModalParam';
import { useScrollTopOnNavigate } from '../../hooks/useScrollTopOnNavigate';
import { DitjenMotif } from './DitjenMotif';
import { SiteFooter } from './SiteFooter';
import { SiteHeader } from './SiteHeader';

/**
 * Modal yang dikendalikan query URL (`?daftar=dibuka`), berlaku di semua halaman publik.
 * Tautan lama `?program=<slug>` (dulu popup program) dialihkan ke halaman detail.
 */
function UrlModals() {
  const modal = useModalParam();

  if (modal.program) {
    return <Navigate to={`/program/${encodeURIComponent(modal.program)}`} replace />;
  }
  if (modal.daftar === 'dibuka') {
    return <OpenProgramsModal onClose={modal.closeAll} />;
  }
  return null;
}

export function PublicLayout() {
  // Kunci = pathname saja: animasi masuk halaman tidak terulang saat popup (?daftar=…) dibuka.
  const { pathname } = useLocation();
  useScrollTopOnNavigate();
  return (
    <div className="relative isolate flex min-h-screen flex-col">
      <DitjenMotif />
      <SiteHeader />
      <main id="konten" className="flex-1">
        <div key={pathname} className="animate-rise">
          <Outlet />
        </div>
      </main>
      <SiteFooter />
      <UrlModals />
    </div>
  );
}
