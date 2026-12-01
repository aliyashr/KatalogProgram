import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import logoKemdiktisaintek from '../../assets/logos/logo-kemdiktisaintek.avif';
import logoRisbang from '../../assets/logos/logo-risbang.webp';
import { BerdampakLogo } from './BerdampakLogo';
import { NAV_ITEMS, type NavItem } from './navLinks';

function NavEntry({ item, className }: { item: NavItem; className: string }) {
  const cls = `${className} ${item.active ? 'font-bold' : 'font-normal'}`;
  const ariaCurrent = item.active ? ('page' as const) : undefined;
  if (item.internal) {
    return (
      <Link to={item.href} className={cls} aria-current={ariaCurrent}>
        {item.label}
      </Link>
    );
  }
  return (
    <a href={item.href} className={cls} aria-current={ariaCurrent}>
      {item.label}
    </a>
  );
}

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const drawerId = useId();
  const burgerRef = useRef<HTMLButtonElement>(null);
  const { pathname } = useLocation();

  const close = useCallback((returnFocus: boolean) => {
    setOpen(false);
    if (returnFocus) burgerRef.current?.focus();
  }, []);

  // Tutup drawer saat berpindah halaman.
  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  // Esc menutup drawer dan mengembalikan fokus ke tombol burger.
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close(true);
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [open, close]);

  return (
    <header className="relative z-40 bg-white">
      <div className="mx-auto flex w-full max-w-page items-center justify-between gap-4 px-4 py-4 sm:px-8 lg:px-12 lg:py-10 2xl:px-[70px]">
        <Link
          to="/"
          aria-label="Beranda Katalog Program"
          className="flex min-w-0 items-center gap-3 sm:gap-6 lg:gap-9"
        >
          <img
            src={logoKemdiktisaintek}
            alt="Kemdiktisaintek"
            className="h-6 w-auto min-w-0 shrink object-contain sm:h-8 lg:h-9 2xl:h-10"
          />
          <BerdampakLogo className="h-6 sm:h-8 lg:h-9 2xl:h-10" />
          <img
            src={logoRisbang}
            alt="Ditjen Risbang"
            className="h-6 w-auto min-w-0 shrink object-contain sm:h-8 lg:h-9 2xl:h-10"
          />
        </Link>

        <nav aria-label="Navigasi utama" className="hidden lg:block">
          <ul className="flex items-center gap-6 xl:gap-8">
            {NAV_ITEMS.map((item) => (
              <li key={item.label}>
                <NavEntry
                  item={item}
                  className="whitespace-nowrap text-lg text-black transition-colors hover:text-navy-500 2xl:text-2xl"
                />
              </li>
            ))}
          </ul>
        </nav>

        <button
          ref={burgerRef}
          type="button"
          className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-md text-navy-900 hover:bg-neutral-100 lg:hidden"
          aria-expanded={open}
          aria-controls={drawerId}
          aria-label={open ? 'Tutup menu' : 'Buka menu'}
          onClick={() => setOpen((v) => !v)}
        >
          <svg
            viewBox="0 0 24 24"
            className="h-6 w-6"
            aria-hidden="true"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          >
            {open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
          </svg>
        </button>
      </div>

      <nav
        id={drawerId}
        aria-label="Navigasi utama (seluler)"
        hidden={!open}
        className="absolute inset-x-0 top-full border-t border-neutral-200 bg-white shadow-lg lg:hidden"
      >
        <ul className="flex flex-col px-4 py-2 sm:px-8">
          {NAV_ITEMS.map((item) => (
            <li key={item.label}>
              <NavEntry
                item={item}
                className="block rounded-md px-2 py-3 text-base text-black hover:bg-neutral-100"
              />
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
