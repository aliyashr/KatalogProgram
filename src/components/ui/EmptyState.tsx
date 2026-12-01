import type { ReactNode } from 'react';

interface EmptyStateProps {
  title: string;
  description?: ReactNode;
  action?: ReactNode;
  /** `alert` untuk kondisi error agar diumumkan pembaca layar. */
  role?: 'status' | 'alert';
  className?: string;
}

export function EmptyState({
  title,
  description,
  action,
  role = 'status',
  className = '',
}: EmptyStateProps) {
  return (
    <div role={role} className={`flex flex-col items-center gap-2 py-8 text-center ${className}`}>
      <p className="text-lg font-semibold text-navy-900">{title}</p>
      {description && <p className="max-w-md text-sm text-navy-700">{description}</p>}
      {action && <div className="mt-2">{action}</div>}
    </div>
  );
}
