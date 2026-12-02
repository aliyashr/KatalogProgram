import { Link } from 'react-router-dom';
import logoKemdiktisaintek from '../../assets/logos/logo-kemdiktisaintek.avif';
import logoRisbang from '../../assets/logos/logo-risbang.webp';

interface SiteLogosProps {
  to: string;
  label: string;
}

/** Logo header (Kemdiktisaintek dan Ditjen Risbang) sebagai satu tautan. */
export function SiteLogos({ to, label }: SiteLogosProps) {
  return (
    <Link to={to} aria-label={label} className="flex min-w-0 items-center gap-3 sm:gap-6 lg:gap-9">
      <img
        src={logoKemdiktisaintek}
        alt="Kemdiktisaintek"
        width={828}
        height={128}
        className="h-6 w-auto min-w-0 shrink object-contain sm:h-8 lg:h-9 2xl:h-10"
      />
      <img
        src={logoRisbang}
        alt="Ditjen Risbang"
        width={400}
        height={177}
        className="h-6 w-auto min-w-0 shrink object-contain sm:h-8 lg:h-9 2xl:h-10"
      />
    </Link>
  );
}
