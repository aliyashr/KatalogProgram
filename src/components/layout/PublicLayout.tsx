import { Outlet, useLocation } from 'react-router-dom';
import { OpenProgramsModal } from '../../features/programs/OpenProgramsModal';
import { ProgramModal } from '../../features/programs/ProgramModal';
import { useModalParam } from '../../hooks/useModalParam';
import { DitjenMotif } from './DitjenMotif';
import { SiteFooter } from './SiteFooter';
import { SiteHeader } from './SiteHeader';

/** Modal yang dikendalikan query URL (`?daftar=dibuka`, `?program=<slug>`), berlaku di semua halaman publik. */
function UrlModals() {
  const modal = useModalParam();

  if (modal.program) {
    return (
      <ProgramModal
        key={modal.program}
        slug={modal.program}
        onClose={modal.closeAll}
        onBack={modal.daftar === 'dibuka' ? modal.back : undefined}
      />
    );
  }
  if (modal.daftar === 'dibuka') {
    return <OpenProgramsModal onClose={modal.closeAll} />;
  }
  return null;
}

export function PublicLayout() {
  // Kunci = pathname saja: animasi masuk halaman tidak terulang saat popup (?program=…) dibuka.
  const { pathname } = useLocation();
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
