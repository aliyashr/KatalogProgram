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

interface StatusBadgeProps {
  status: ProgramStatus;
  /** Teks pengganti, mis. "Dibuka s.d. 31 Desember 2026". Default: istilah baku status. */
  label?: string;
  /** `soft`: latar lembut, teks berwarna status (untuk chip kecil). */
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
      {label ?? STATUS_TEXT[status]}
    </span>
  );
}
