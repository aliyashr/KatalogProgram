interface CloseButtonProps {
  onClick: () => void;
  label?: string;
  className?: string;
}

/** Tombol ikon × untuk menutup modal. */
export function CloseButton({ onClick, label = 'Tutup dialog', className = '' }: CloseButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className={`inline-flex h-9 w-9 items-center justify-center rounded-lg bg-neutral-100 text-navy-900 transition-colors hover:bg-neutral-200 ${className}`}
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
