interface BerdampakLogoProps {
  className?: string;
}

/**
 * Placeholder logo "Diktisaintek Berdampak".
 * TODO: aset resmi tidak tersedia di `legacy/` — ganti dengan file logo resmi
 * (mis. `src/assets/logos/logo-diktisaintek-berdampak.svg`) begitu tersedia.
 */
export function BerdampakLogo({ className = '' }: BerdampakLogoProps) {
  return (
    <span
      role="img"
      aria-label="Diktisaintek Berdampak"
      className={`inline-flex shrink-0 items-center gap-1.5 ${className}`}
    >
      <svg viewBox="0 0 32 32" aria-hidden="true" className="h-full w-auto">
        <circle cx="13" cy="19" r="11" fill="#2F80ED" />
        <path
          d="M4 17c6 4 14 4 24-6"
          stroke="#F5B800"
          strokeWidth="5"
          fill="none"
          strokeLinecap="round"
        />
        <circle cx="21" cy="6" r="4" fill="#F5B800" />
      </svg>
      <span className="flex flex-col text-[0.5rem] font-bold uppercase leading-[1.05] tracking-tight sm:text-[0.625rem]">
        <span className="text-navy-700">Diktisaintek</span>
        <span className="text-[#1F6FD1]">Berdampak</span>
      </span>
    </span>
  );
}
