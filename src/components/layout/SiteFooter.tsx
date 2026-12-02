import { Link } from 'react-router-dom';
import logoRisbang from '../../assets/logos/logo-risbang.webp';
import { InstagramIcon } from './InstagramIcon';

const INSTAGRAM_HANDLE = 'ditjenrisbang.ri';

export function SiteFooter() {
  const year = new Date().getFullYear();

  return (
    <footer className="on-dark bg-footer-gradient text-white">
      <div className="mx-auto flex w-full max-w-page flex-col gap-8 px-6 py-10 sm:px-12 md:flex-row md:items-start md:justify-between lg:px-16 lg:py-14 2xl:px-[100px]">
        <div className="flex flex-col gap-4">
          <img
            src={logoRisbang}
            alt="Ditjen Risbang"
            width={400}
            height={177}
            loading="lazy"
            className="h-14 w-auto self-start lg:h-20"
          />
          <p className="text-xs font-semibold leading-relaxed tracking-[0.12em] lg:text-sm">
            © {year} Kemdiktisaintek – Ditjen Risbang.
            <br />
            Hak Cipta Dilindungi.
          </p>
          <Link
            to="/admin/login"
            className="self-start rounded text-xs text-white/80 underline-offset-4 transition-colors hover:text-white hover:underline lg:text-sm"
          >
            Masuk admin
          </Link>
        </div>

        <div className="flex flex-col gap-3 md:items-end md:text-right">
          <h2 className="text-sm font-semibold tracking-[0.12em] lg:text-lg">Kontak Kami</h2>
          <a
            href={`https://instagram.com/${INSTAGRAM_HANDLE}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-3 self-start text-sm font-semibold tracking-[0.12em] hover:underline md:self-end lg:text-base"
          >
            <InstagramIcon className="h-7 w-7 shrink-0 lg:h-8 lg:w-8" />
            <span>@{INSTAGRAM_HANDLE}</span>
            <span className="sr-only">(Instagram, membuka tab baru)</span>
          </a>
          <address className="text-xs not-italic leading-relaxed tracking-[0.12em] text-white/90 lg:text-sm">
            Direktorat Jenderal Riset Dan Pengembangan,
            <br />
            Kementerian Pendidikan Tinggi, Sains, Dan Teknologi
            <br />
            Republik Indonesia
          </address>
        </div>
      </div>
    </footer>
  );
}
