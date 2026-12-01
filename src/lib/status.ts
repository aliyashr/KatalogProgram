import { formatDateId, todayInJakarta, type IsoDate } from './date';
import type { Program } from './supabase';

export type ProgramStatus = 'open' | 'soon' | 'closed';

export type StatusInput = Pick<Program, 'open_date' | 'close_date' | 'is_always_open'>;

/** Istilah status baku untuk badge. */
export const STATUS_TEXT: Record<ProgramStatus, string> = {
  open: 'Dibuka',
  soon: 'Akan Dibuka',
  closed: 'Ditutup',
};

/**
 * Status pendaftaran dihitung dari tanggal (zona Asia/Jakarta).
 * Hari H buka dan hari H tutup sama-sama dihitung Dibuka.
 */
export function getProgramStatus(p: StatusInput, today: IsoDate = todayInJakarta()): ProgramStatus {
  if (p.is_always_open) return 'open';
  if (p.open_date === null) return 'soon';
  if (today < p.open_date) return 'soon';
  if (p.close_date !== null && today > p.close_date) return 'closed';
  return 'open';
}

export function getStatusLabel(p: StatusInput, today: IsoDate = todayInJakarta()): string {
  const status = getProgramStatus(p, today);
  switch (status) {
    case 'open':
      if (p.is_always_open) return 'Dibuka sepanjang tahun';
      return p.close_date ? `Dibuka s.d. ${formatDateId(p.close_date)}` : 'Dibuka';
    case 'soon':
      return p.open_date ? `Akan dibuka ${formatDateId(p.open_date)}` : 'Akan dibuka';
    case 'closed':
      return 'Ditutup';
  }
}
