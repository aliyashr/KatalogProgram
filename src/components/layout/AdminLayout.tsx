import { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useSession, useSignOut } from '../../features/auth/api';
import { SiteLogos } from './SiteLogos';

/** Ukuran & gaya teks sama dengan menu header publik (`SiteHeader`). */
const headerText = 'whitespace-nowrap text-lg 2xl:text-2xl';

const navLinkClass = ({ isActive }: { isActive: boolean }) =>
  `${headerText} text-black transition-colors hover:text-navy-500 ${
    isActive ? 'font-bold' : 'font-normal'
  }`;

/** Kerangka halaman admin: logo yang sama dengan situs publik + menu admin. */
export function AdminLayout() {
  const { session } = useSession();
  const signOut = useSignOut();
  const navigate = useNavigate();
  const [signingOut, setSigningOut] = useState(false);

  const onSignOut = async () => {
    setSigningOut(true);
    await signOut();
    navigate('/admin/login', { replace: true });
  };

  return (
    <div className="flex min-h-screen flex-col bg-white">
      <header className="border-b border-neutral-200 bg-white">
        <div className="mx-auto flex w-full max-w-page flex-wrap items-center justify-between gap-x-8 gap-y-3 px-4 py-4 sm:px-8 lg:px-12 lg:py-6 2xl:px-[70px]">
          <SiteLogos to="/admin" label="Beranda admin" />

          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 xl:gap-x-8">
            <nav aria-label="Navigasi admin" className="flex items-center gap-6 xl:gap-8">
              <NavLink to="/admin" end className={navLinkClass}>
                Program
              </NavLink>
              <Link
                to="/"
                target="_blank"
                rel="noopener noreferrer"
                className={navLinkClass({ isActive: false })}
              >
                Lihat situs
                <span className="sr-only"> (membuka tab baru)</span>
              </Link>
            </nav>
            <div className="flex items-center gap-4">
              {session?.user.email && (
                <span className={`${headerText} hidden text-neutral-500 md:inline`}>
                  {session.user.email}
                </span>
              )}
              <button
                type="button"
                onClick={() => void onSignOut()}
                disabled={signingOut}
                className={`${headerText} rounded-lg border border-neutral-200 px-4 py-1.5 text-black transition-colors hover:bg-neutral-100 disabled:opacity-60`}
              >
                {signingOut ? 'Keluar…' : 'Keluar'}
              </button>
            </div>
          </div>
        </div>
      </header>
      <main id="konten" className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-8 sm:py-8">
        <Outlet />
      </main>
    </div>
  );
}
