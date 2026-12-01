import { Link } from 'react-router-dom';

type BackLinkProps = {
  /** Tujuan untuk pembaca layar, mis. "ke daftar" → dibaca "Kembali ke daftar". */
  context?: string;
  className?: string;
} & ({ to: string; onClick?: never } | { onClick: () => void; to?: never });

const cls =
  '-ml-2 inline-flex items-center gap-2 rounded-lg px-2 py-1 text-base text-neutral-500 transition-colors hover:bg-neutral-100 hover:text-navy-900';

function Content({ context }: { context?: string }) {
  return (
    <>
      <svg
        viewBox="0 0 24 24"
        aria-hidden="true"
        className="h-4 w-4"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M15 5l-7 7 7 7" />
      </svg>
      Kembali
      {context && <span className="sr-only"> {context}</span>}
    </>
  );
}

/** Tombol/tautan "‹ Kembali" yang dipakai seragam di halaman publik dan admin. */
export function BackLink({ context, className = '', ...target }: BackLinkProps) {
  if (target.to !== undefined) {
    return (
      <Link to={target.to} className={`${cls} ${className}`}>
        <Content context={context} />
      </Link>
    );
  }
  return (
    <button type="button" onClick={target.onClick} className={`${cls} ${className}`}>
      <Content context={context} />
    </button>
  );
}
