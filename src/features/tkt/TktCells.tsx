import type { CSSProperties } from 'react';
import { TKT_TONE_CLASS, type TktTone } from './tktStyles';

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

/**
 * Tanda TKT yang termasuk rentang program: lingkaran berisi centang. Warna menurut peran:
 * entry hijau tua lembut, TKT antara hijau muda lembut, target navy.
 */
export function TktCheck({
  className = '',
  style,
  tone = 'target',
}: {
  className?: string;
  style?: CSSProperties;
  tone?: TktTone;
}) {
  return (
    <span
      aria-hidden="true"
      style={style}
      className={`inline-flex h-7 w-7 items-center justify-center rounded-full ${TKT_TONE_CLASS[tone]} ${className}`}
    >
      <CheckIcon className="h-4 w-4" />
    </span>
  );
}
