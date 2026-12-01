import { STATUS_TEXT, type ProgramStatus } from '../../lib/status';

const SOLID: Record<ProgramStatus, string> = {
  open: 'bg-status-open text-white',
  soon: 'bg-status-soon text-white',
  closed: 'bg-status-closed text-white',
};

const SOFT: Record<ProgramStatus, string> = {
  open: 'bg-status-open-soft text-status-open',
  soon: 'bg-status-soon-soft text-status-soon',
  closed: 'bg-status-closed-soft text-status-closed',
};

const DOT: Record<ProgramStatus, string> = {
  open: 'bg-status-open',
  soon: 'bg-status-soon',
  closed: 'bg-status-closed',
};

interface StatusBadgeProps {
  status: ProgramStatus;
  /** Teks pengganti, mis. "Dibuka s.d. 31 Desember 2026". Default: istilah baku status. */
  label?: string;
  /** `soft`: latar lembut + titik warna (untuk chip kecil di popup). */
  variant?: 'solid' | 'soft';
  className?: string;
}

export function StatusBadge({
  status,
  label,
  variant = 'solid',
  className = '',
}: StatusBadgeProps) {
  const colors = variant === 'soft' ? SOFT[status] : SOLID[status];
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ${colors} ${className}`}
    >
      {variant === 'soft' && (
        <span aria-hidden="true" className={`h-1.5 w-1.5 rounded-full ${DOT[status]}`} />
      )}
      {label ?? STATUS_TEXT[status]}
    </span>
  );
}
