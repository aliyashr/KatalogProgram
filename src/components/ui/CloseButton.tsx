interface CloseButtonProps {
  onClick: () => void;
  label?: string;
  /** `dark`: untuk dipasang di atas latar navy. */
  tone?: 'light' | 'dark';
  className?: string;
}

const TONE = {
  light: 'bg-neutral-100 text-navy-900 hover:bg-neutral-200',
  dark: 'bg-white/10 text-white hover:bg-white/20 focus-visible:ring-white focus-visible:ring-offset-navy-900',
};

/** Tombol ikon × untuk menutup modal. */
export function CloseButton({
  onClick,
  label = 'Tutup dialog',
  tone = 'light',
  className = '',
}: CloseButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className={`inline-flex h-9 w-9 items-center justify-center rounded-lg transition-colors ${TONE[tone]} ${className}`}
    >
      <svg
        viewBox="0 0 24 24"
        aria-hidden="true"
        className="h-5 w-5"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      >
        <path d="M6 6l12 12M18 6L6 18" />
      </svg>
    </button>
  );
}
