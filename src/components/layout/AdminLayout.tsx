import { useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useAdminSession, useSignOut } from '../../features/auth/api';
import { useScrollTopOnNavigate } from '../../hooks/useScrollTopOnNavigate';
import { SiteLogos } from './SiteLogos';

/** Ukuran & gaya teks sama dengan menu header publik (`SiteHeader`). */
const headerText = 'whitespace-nowrap text-base 2xl:text-lg';

const navLinkClass = ({ isActive }: { isActive: boolean }) =>
  `${headerText} text-black transition-colors hover:text-navy-500 ${
    isActive ? 'font-bold' : 'font-normal'
  }`;

/** Kerangka halaman admin: logo yang sama dengan situs publik + menu admin. */
export function AdminLayout() {
  const { data: admin } = useAdminSession();
  const signOut = useSignOut();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [signingOut, setSigningOut] = useState(false);
  useScrollTopOnNavigate();

  const onSignOut = async () => {
    setSigningOut(true);
    await signOut();
    navigate('/admin/login', { replace: true });
  };

  return (
    <div className="flex min-h-screen flex-col">
      <header className="border-b border-navy-900/10">
        <div className="mx-auto flex w-full max-w-page flex-wrap items-center justify-between gap-x-8 gap-y-3 px-4 py-4 sm:px-8 lg:px-12 lg:py-6 2xl:px-[70px]">
          <div className="flex min-w-0 items-center gap-3 sm:gap-4">
            <SiteLogos to="/admin" label="Beranda admin" />
            <span className="shrink-0 rounded-full bg-navy-900 px-3 py-0.5 text-xs font-semibold tracking-wider text-gold">
              Admin
            </span>
          </div>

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
              {admin?.email && (
                <span className={`${headerText} hidden text-navy-500 md:inline`}>
                  {admin.email}
                </span>
              )}
              <button
                type="button"
                onClick={() => void onSignOut()}
                disabled={signingOut}
                className={`${headerText} rounded-lg border border-navy-900/15 px-4 py-1.5 text-black transition-colors hover:bg-navy-900/5 disabled:opacity-60`}
              >
                {signingOut ? 'Keluar…' : 'Keluar'}
              </button>
            </div>
          </div>
        </div>
      </header>
      <main id="konten" className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-8 sm:py-8">
        <div key={pathname} className="animate-rise">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
