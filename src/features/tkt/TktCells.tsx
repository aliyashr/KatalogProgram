import type { CSSProperties } from 'react';

export function CheckIcon({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="3"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <path d="M5 12.5l4.5 4.5L19 7.5" />
    </svg>
  );
}

/** Tanda TKT yang termasuk rentang program: lingkaran navy berisi centang. */
export function TktCheck({ className = '', style }: { className?: string; style?: CSSProperties }) {
  return (
    <span
      aria-hidden="true"
      style={style}
      className={`inline-flex h-7 w-7 items-center justify-center rounded-full bg-navy-900 text-white ${className}`}
    >
      <CheckIcon className="h-4 w-4" />
    </span>
  );
}
